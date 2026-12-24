import type { FormEvent } from 'react'
import {
  DEMO_EXAMPLE_QUESTION,
  EXECUTION_MODES,
  PRESET_PROMPTS,
} from '../data/mockRecommendations'
import type { ExecutionMode, PresetPrompt } from '../types/recommend'

interface AiHeroSectionProps {
  mode: ExecutionMode
  prompt: string
  isLoading: boolean
  onModeChange: (mode: ExecutionMode) => void
  onPromptChange: (prompt: string) => void
  onSelectPreset: (preset: PresetPrompt) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function AiHeroSection({
  mode,
  prompt,
  isLoading,
  onModeChange,
  onPromptChange,
  onSelectPreset,
  onSubmit,
}: AiHeroSectionProps) {
  const isDemo = mode === 'demo'
  const displayedText = isDemo ? DEMO_EXAMPLE_QUESTION : prompt

  return (
    <section
      aria-label="AI 맞춤 학식 추천 입력"
      className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
        {/* Left Hero Copy (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="inline-flex self-start items-center gap-gutter-xs rounded-full bg-light-secondary-container px-gutter-md py-gutter-xs">
            <span
              className="material-symbols-outlined text-body-md text-light-on-secondary-container"
              aria-hidden="true"
            >
              local_fire_department
            </span>
            <span className="font-label text-label-md text-light-on-secondary-container">
              AI 맞춤 학식 추천 · Step 09 서버 검증
            </span>
          </div>

          <h1 className="font-display text-headline-lg lg:text-display-lg text-light-on-surface text-balance">
            <span className="whitespace-nowrap">원하는 조건을</span>{' '}
            <span className="text-light-primary whitespace-nowrap">
              편하게 말해보세요
            </span>
          </h1>

          <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
            예산, 캠퍼스, 선호하거나 피하고 싶은 식재료를 자연어로 입력하면 AI가
            조건을 추출하고 공식 식단표와 대조해 검증된 메뉴만 추천합니다.
          </p>

          {/* Execution Mode Selector (데모 / 가상 / 공식) */}
          <div
            className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs"
            role="group"
            aria-label="실행 모드 선택"
          >
            <span className="font-label text-label-md text-light-on-surface mr-gutter-xs">
              실행 모드
            </span>
            {EXECUTION_MODES.map((option) => {
              const isActive = mode === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onModeChange(option.value)}
                  className={
                    isActive
                      ? 'inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-primary shadow-sm active:scale-[0.97] transition-all duration-state-change ease-state-change'
                      : 'inline-flex items-center justify-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface-variant hover:bg-light-surface-variant hover:text-light-on-surface active:scale-[0.97] transition-all duration-state-change ease-state-change'
                  }
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {option.icon}
                  </span>
                  <span>{option.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Right Hero Image Showcase (5 cols) */}
        <div className="lg:col-span-5">
          <div className="group relative rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
            <div className="overflow-hidden">
              <img
                src="/images/image_1.png"
                alt="따뜻한 한식 학식 상차림과 신선한 반찬"
                className="w-full h-52 lg:h-60 object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-[1.03]"
              />
            </div>
            <div className="p-gutter-sm px-gutter-md bg-light-surface-container-lowest border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-on-surface">
                <span
                  className="material-symbols-outlined text-body-md text-light-primary"
                  aria-hidden="true"
                >
                  psychology
                </span>
                자연어 조건 추출
              </span>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-tertiary">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  fact_check
                </span>
                공식 식단 대조 검증
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Natural Language Input Card */}
      <form
        onSubmit={onSubmit}
        className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <label
            htmlFor="ai-prompt-input"
            className="font-label text-label-lg text-light-on-surface flex items-center gap-gutter-xs"
          >
            <span
              className="material-symbols-outlined text-body-lg text-light-primary"
              aria-hidden="true"
            >
              chat_bubble
            </span>
            오늘 먹고 싶은 학식 조건을 입력하세요
          </label>
          {isDemo && (
            <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-sm text-light-on-surface">
              <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                lock
              </span>
              데모 모드 고정 질문 (API에는 빈 question 전송)
            </span>
          )}
        </div>

        <div className="relative">
          <textarea
            id="ai-prompt-input"
            maxLength={600}
            rows={3}
            readOnly={isDemo}
            value={displayedText}
            onChange={(e) => onPromptChange(e.target.value)}
            placeholder="예: 2027-01-07 용봉캠퍼스 점심을 6천 원 이하로 찾아 줘. 두부를 좋아하고 우동은 피하고 싶어."
            className={
              isDemo
                ? 'w-full min-h-[88px] rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm pb-8 font-body text-body-md text-light-on-surface-variant placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 transition-colors duration-state-change ease-state-change resize-y'
                : 'w-full min-h-[88px] rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm pb-8 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 transition-colors duration-state-change ease-state-change resize-y'
            }
          />
          <span className="absolute right-3 bottom-2.5 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {displayedText.length} / 600
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          {/* Example Prompt Chips */}
          <div
            className="flex flex-wrap items-center gap-gutter-xs"
            role="group"
            aria-label="예시 질문 선택"
          >
            <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
              예시 질문:
            </span>
            {PRESET_PROMPTS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectPreset(preset)}
                className="rounded-full bg-light-surface border border-light-outline-variant px-3 py-1 font-label text-label-sm text-light-on-surface hover:bg-light-surface-variant hover:border-light-primary/40 active:scale-[0.97] transition-all duration-state-change ease-state-change"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Primary CTA */}
          <button
            type="submit"
            disabled={isLoading || (!isDemo && !prompt.trim())}
            className="w-full md:w-auto inline-flex items-center justify-center gap-gutter-xs rounded bg-light-primary hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary shadow-sm hover:shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-all duration-state-change ease-state-change whitespace-nowrap"
          >
            <span
              className={`material-symbols-outlined text-body-lg${isLoading ? ' animate-spin' : ''}`}
              aria-hidden="true"
            >
              {isLoading ? 'progress_activity' : 'auto_awesome'}
            </span>
            <span>{isLoading ? '추천 요청 중…' : 'AI 추천 받기'}</span>
          </button>
        </div>
      </form>
    </section>
  )
}
