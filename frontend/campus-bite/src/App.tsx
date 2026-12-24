import { useState, type FormEvent } from 'react'
import { AiHeroSection } from './components/AiHeroSection'
import { ApiInspector } from './components/ApiInspector'
import { CandidateGrid } from './components/CandidateGrid'
import { ExtractedConditionsBar } from './components/ExtractedConditionsBar'
import { FeedbackCard } from './components/FeedbackCard'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { LoadingSkeleton } from './components/LoadingSkeleton'
import { MenuSearchSection } from './components/MenuSearchSection'
import { StatusBanner } from './components/StatusBanner'
import { VerifiedRecommendCard } from './components/VerifiedRecommendCard'
import { DEMO_EXAMPLE_QUESTION } from './data/mockRecommendations'
import {
  ApiError,
  getFeedback,
  loadReceiptFromStorage,
  postFeedback,
  postRecommend,
  saveReceiptToStorage,
} from './services/api'
import type {
  ApiTrace,
  AppTab,
  ExecutionMode,
  FeedbackResponse,
  PresetPrompt,
  RecommendResponse,
} from './types/recommend'

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('ai')
  const [campusLabel, setCampusLabel] = useState('용봉캠퍼스')

  // AI recommend state
  const [mode, setMode] = useState<ExecutionMode>('demo')
  const [prompt, setPrompt] = useState(DEMO_EXAMPLE_QUESTION)
  const [response, setResponse] = useState<RecommendResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  // Feedback state
  const [savedReceipt, setSavedReceipt] = useState<string | null>(() =>
    loadReceiptFromStorage(),
  )
  const [rating, setRating] = useState(5)
  const [savedRating, setSavedRating] = useState<number | null>(null)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [lookupResult, setLookupResult] = useState<FeedbackResponse | null>(null)
  const [isSavingFeedback, setIsSavingFeedback] = useState(false)
  const [isLookingUpFeedback, setIsLookingUpFeedback] = useState(false)

  // Inspector trace
  const [trace, setTrace] = useState<ApiTrace | null>(null)

  const activeReceipt = response?.receipt ?? savedReceipt

  async function runRecommend(targetMode: ExecutionMode, targetPrompt: string) {
    setIsLoading(true)
    setApiError(null)
    setFeedbackError(null)
    setLookupResult(null)
    setSavedRating(null)

    try {
      const { data, trace: nextTrace } = await postRecommend(
        targetMode,
        targetPrompt,
      )
      setResponse(data)
      setTrace(nextTrace)
      if (data.conditions.campus) {
        setCampusLabel(
          data.conditions.campus.endsWith('캠퍼스')
            ? data.conditions.campus
            : `${data.conditions.campus}캠퍼스`,
        )
      }
      if (data.receipt) {
        setSavedReceipt(data.receipt)
        saveReceiptToStorage(data.receipt)
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setApiError(err.message)
        if (err.trace) setTrace(err.trace)
      } else {
        setApiError('추천 요청 중 알 수 없는 오류가 발생했습니다.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void runRecommend(mode, prompt)
  }

  function handleSelectPreset(preset: PresetPrompt) {
    setMode(preset.mode)
    setPrompt(preset.prompt)
  }

  function handleResetToDemo() {
    setMode('demo')
    setPrompt(DEMO_EXAMPLE_QUESTION)
    void runRecommend('demo', '')
  }

  async function handleSaveFeedback() {
    if (!activeReceipt) return
    setIsSavingFeedback(true)
    setFeedbackError(null)
    try {
      const { data, trace: nextTrace } = await postFeedback(activeReceipt, rating)
      setTrace(nextTrace)
      setSavedRating(data.rating)
      setLookupResult(data)
    } catch (err) {
      if (err instanceof ApiError) {
        setFeedbackError(err.message)
        if (err.trace) setTrace(err.trace)
      } else {
        setFeedbackError('평점 저장 중 오류가 발생했습니다.')
      }
    } finally {
      setIsSavingFeedback(false)
    }
  }

  async function handleLookupFeedback() {
    if (!activeReceipt) return
    setIsLookingUpFeedback(true)
    setFeedbackError(null)
    try {
      const { data, trace: nextTrace } = await getFeedback(activeReceipt)
      setTrace(nextTrace)
      setLookupResult(data)
      if (data.rating !== null) setSavedRating(data.rating)
    } catch (err) {
      if (err instanceof ApiError) {
        setFeedbackError(err.message)
        if (err.trace) setTrace(err.trace)
      } else {
        setFeedbackError('평점 조회 중 오류가 발생했습니다.')
      }
    } finally {
      setIsLookingUpFeedback(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body">
      <Header
        activeTab={activeTab}
        campusLabel={campusLabel}
        onTabChange={setActiveTab}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-xl">
        {activeTab === 'search' ? (
          <MenuSearchSection
            onTrace={setTrace}
            onCampusLabelChange={setCampusLabel}
          />
        ) : (
          <>
            <AiHeroSection
              mode={mode}
              prompt={prompt}
              isLoading={isLoading}
              onModeChange={setMode}
              onPromptChange={setPrompt}
              onSelectPreset={handleSelectPreset}
              onSubmit={handleSubmit}
            />

            {response && (
              <ExtractedConditionsBar conditions={response.conditions} />
            )}

            {isLoading && (
              <LoadingSkeleton
                stepLabel={
                  mode === 'demo'
                    ? '로컬 FastAPI(demo) 추천 및 검증 중…'
                    : '조건 추출 · 식단 대조 · 서버 검증 중…'
                }
              />
            )}

            {!isLoading && apiError && (
              <StatusBanner
                status="error"
                message={apiError}
                actionLabel="다시 시도"
                onAction={() => void runRecommend(mode, prompt)}
              />
            )}

            {!isLoading && !apiError && response && (
              <section
                aria-label="AI 추천 검증 결과"
                className="flex flex-col gap-gutter-lg"
              >
                {response.status === 'verified' && response.selected ? (
                  <>
                    <VerifiedRecommendCard
                      selected={response.selected}
                      reason={response.reason}
                      remaining={response.remaining}
                      source={response.source}
                      fetchedAt={response.fetched_at}
                    />
                    {response.receipt && (
                      <FeedbackCard
                        receipt={response.receipt}
                        rating={rating}
                        savedRating={savedRating}
                        storageWarning={response.storage_warning}
                        feedbackError={feedbackError}
                        lookupResult={lookupResult}
                        isSaving={isSavingFeedback}
                        isLookingUp={isLookingUpFeedback}
                        onRatingChange={setRating}
                        onSave={() => void handleSaveFeedback()}
                        onLookup={() => void handleLookupFeedback()}
                      />
                    )}
                  </>
                ) : (
                  response.status !== 'ready' && response.status !== 'verified' && (
                    <StatusBanner
                      status={response.status}
                      message={response.message}
                      onAction={handleResetToDemo}
                    />
                  )
                )}
              </section>
            )}

            {!isLoading && !apiError && !response && (
              <section className="flex flex-col gap-gutter-md">
                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
                  위의 <strong>AI 추천 받기</strong> 버튼을 눌러 로컬 FastAPI(
                  <code>POST /api/recommend</code>)와 연결해 보세요.{' '}
                  <strong>데모 모드</strong>는 Gemini 키 없이 바로 동작합니다.
                </div>

                {savedReceipt && (
                  <FeedbackCard
                    receipt={savedReceipt}
                    rating={rating}
                    savedRating={savedRating}
                    feedbackError={feedbackError}
                    lookupResult={lookupResult}
                    isSaving={isSavingFeedback}
                    isLookingUp={isLookingUpFeedback}
                    onRatingChange={setRating}
                    onSave={() => void handleSaveFeedback()}
                    onLookup={() => void handleLookupFeedback()}
                  />
                )}
              </section>
            )}

            {!isLoading && response && (
              <CandidateGrid
                candidates={response.candidates ?? []}
                selectedId={response.selected?.id}
                source={response.source}
                unknown={response.unknown}
                overBudget={response.over_budget}
              />
            )}
          </>
        )}

        <ApiInspector trace={trace} />
      </main>

      <Footer />
    </div>
  )
}

export default App
