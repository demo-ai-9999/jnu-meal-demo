import { maskReceipt } from '../data/mockRecommendations'
import type { FeedbackResponse } from '../types/recommend'

interface FeedbackCardProps {
  receipt: string
  rating: number
  savedRating: number | null
  storageWarning?: string
  feedbackError: string | null
  lookupResult: FeedbackResponse | null
  isSaving: boolean
  isLookingUp: boolean
  onRatingChange: (rating: number) => void
  onSave: () => void
  onLookup: () => void
}

const STARS = [1, 2, 3, 4, 5]

export function FeedbackCard({
  receipt,
  rating,
  savedRating,
  storageWarning,
  feedbackError,
  lookupResult,
  isSaving,
  isLookingUp,
  onRatingChange,
  onSave,
  onLookup,
}: FeedbackCardProps) {
  const masked = maskReceipt(receipt)

  return (
    <section
      aria-label="추천 별점 피드백"
      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              이 추천이 마음에 드셨나요?
            </h3>
            {savedRating !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-light-tertiary-container/15 border border-light-tertiary-container/30 px-2.5 py-0.5 font-label text-label-sm text-light-tertiary">
                <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                  check_circle
                </span>
                <span>SQLite 저장됨 · {savedRating}점</span>
              </span>
            )}
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant">
            영수증 키:{' '}
            <span className="font-medium text-light-on-surface">{masked}</span> (본인
            평가 조회·수정용)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          {/* 1~5 Star Rating Buttons */}
          <div
            className="flex items-center gap-1"
            role="radiogroup"
            aria-label="추천 만족도 별점"
          >
            {STARS.map((star) => {
              const filled = star <= rating
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={rating === star}
                  aria-label={`${star}점`}
                  onClick={() => onRatingChange(star)}
                  className={
                    filled
                      ? 'w-10 h-10 flex items-center justify-center rounded-full text-accent transition-transform duration-state-change ease-state-change hover:scale-110 active:scale-95'
                      : 'w-10 h-10 flex items-center justify-center rounded-full text-light-outline-variant hover:text-light-secondary-container transition-transform duration-state-change ease-state-change hover:scale-110 active:scale-95'
                  }
                >
                  <span
                    className={`material-symbols-outlined text-[28px]${filled ? ' icon-filled' : ''}`}
                    aria-hidden="true"
                  >
                    star
                  </span>
                </button>
              )
            })}
          </div>

          {/* Feedback Actions */}
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              disabled={isSaving}
              onClick={onSave}
              className="inline-flex items-center justify-center gap-gutter-xs rounded bg-light-primary hover:bg-light-primary-container disabled:opacity-60 px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-sm active:scale-[0.98] transition-all duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                save
              </span>
              <span>{isSaving ? '저장 중…' : '평가 저장'}</span>
            </button>
            <button
              type="button"
              disabled={isLookingUp}
              onClick={onLookup}
              className="inline-flex items-center justify-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface hover:bg-light-surface-variant disabled:opacity-60 px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface active:scale-[0.98] transition-all duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                receipt_long
              </span>
              <span>{isLookingUp ? '조회 중…' : '저장된 평가 조회'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Storage Warning */}
      {storageWarning && (
        <div className="rounded bg-light-error-container border border-light-error/30 px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-error-container">
          저장소 경고: {storageWarning}
        </div>
      )}

      {/* Feedback API Error */}
      {feedbackError && (
        <div className="rounded bg-light-error-container border border-light-error/30 px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-error-container">
          {feedbackError}
        </div>
      )}

      {/* Lookup Result Strip */}
      {lookupResult && (
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="font-body text-body-sm text-light-on-surface">
            영수증 <span className="font-mono font-medium">{masked}</span> 조회 결과:{' '}
            <strong>{lookupResult.payload.selected.menu}</strong> 추천 · 평점{' '}
            <strong>
              {lookupResult.rating === null ? '미입력' : `${lookupResult.rating}점`}
            </strong>
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            저장 시각: {lookupResult.payload.saved_at.replace('T', ' ')}
          </span>
        </div>
      )}
    </section>
  )
}
