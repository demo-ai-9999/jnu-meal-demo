import type { AppTab } from '../types/recommend'

interface HeaderProps {
  activeTab: AppTab
  campusLabel: string
  onTabChange: (tab: AppTab) => void
}

export function Header({ activeTab, campusLabel, onTabChange }: HeaderProps) {
  const isSearch = activeTab === 'search'
  const isAi = activeTab === 'ai'

  return (
    <header className="sticky top-0 z-20 border-b border-light-outline-variant bg-light-surface-container-lowest/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
        {/* Brand */}
        <div className="flex items-center gap-gutter-sm">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container shadow-sm">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              restaurant
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline text-headline-md text-light-on-surface">
              CampusBite
            </span>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              {isSearch
                ? '전남대 공식 식단 · 조건 검색'
                : 'AI 학식 추천 · 서버 검증 · 별점 피드백'}
            </span>
          </div>
        </div>

        {/* Mode Switch Segment Control */}
        <nav
          aria-label="서비스 모드 전환"
          className="order-3 sm:order-2 w-full sm:w-auto flex justify-center"
        >
          <div className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant p-1 gap-1">
            <button
              type="button"
              aria-current={isSearch ? 'page' : undefined}
              onClick={() => onTabChange('search')}
              className={
                isSearch
                  ? 'inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary shadow-sm px-4 py-1.5 font-label text-label-lg font-semibold transition-all duration-state-change ease-state-change'
                  : 'inline-flex items-center gap-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-variant hover:text-light-on-surface px-4 py-1.5 font-label text-label-lg font-medium transition-all duration-state-change ease-state-change'
              }
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                tune
              </span>
              <span>조건 검색</span>
            </button>
            <button
              type="button"
              aria-current={isAi ? 'page' : undefined}
              onClick={() => onTabChange('ai')}
              className={
                isAi
                  ? 'inline-flex items-center gap-gutter-xs rounded-full bg-light-primary text-light-on-primary shadow-sm px-4 py-1.5 font-label text-label-lg font-semibold transition-all duration-state-change ease-state-change'
                  : 'inline-flex items-center gap-gutter-xs rounded-full text-light-on-surface-variant hover:bg-light-surface-variant hover:text-light-on-surface px-4 py-1.5 font-label text-label-lg font-medium transition-all duration-state-change ease-state-change'
              }
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>AI 추천</span>
            </button>
          </div>
        </nav>

        {/* Right Status Badges */}
        <div className="order-2 sm:order-3 flex flex-wrap items-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              location_on
            </span>
            <span>{campusLabel}</span>
          </span>
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-tertiary-container px-gutter-md py-gutter-xs font-label text-label-md text-light-on-tertiary-container">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              verified
            </span>
            로컬 API 연동
          </span>
        </div>
      </div>
    </header>
  )
}
