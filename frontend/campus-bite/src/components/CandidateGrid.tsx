import { formatPrice, getMenuImage } from '../data/mockRecommendations'
import type { CandidateRow } from '../types/recommend'

interface CandidateGridProps {
  candidates: CandidateRow[]
  selectedId?: string
  source?: string
  unknown?: string[]
  overBudget?: number
}

export function CandidateGrid({
  candidates,
  selectedId,
  source,
  unknown = [],
  overBudget = 0,
}: CandidateGridProps) {
  if (candidates.length === 0 && unknown.length === 0 && overBudget === 0) {
    return null
  }

  const sourceLabel =
    source && /^https?:\/\//.test(source) ? '전남대 공식 식단표' : source || '가상 실습용 식단'

  return (
    <section aria-label="함께 검토한 후보 메뉴" className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">
            함께 검토한 후보 메뉴
          </h2>
          <span className="rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface">
            {candidates.length}개 후보
          </span>
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          식단표에서 예산·캠퍼스 조건을 만족한 후보군입니다
        </span>
      </div>

      {(overBudget > 0 || unknown.length > 0) && (
        <div className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
          {overBudget > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-body-md text-light-secondary" aria-hidden="true">
                payments
              </span>
              예산 초과 제외: <strong className="text-light-on-surface">{overBudget}건</strong>
            </span>
          )}
          {unknown.length > 0 && (
            <span className="inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-body-md text-light-outline" aria-hidden="true">
                help_outline
              </span>
              가격 미확인 식당:{' '}
              <strong className="text-light-on-surface">{unknown.join(', ')}</strong>
            </span>
          )}
        </div>
      )}

      {candidates.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
          {candidates.map((item, idx) => {
            const isSelected = selectedId === item.id
            return (
              <article
                key={item.id}
                className={
                  isSelected
                    ? 'group h-full flex flex-col justify-between rounded-md border border-light-secondary-container bg-light-surface-container-lowest overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-state-change ease-state-change'
                    : 'group h-full flex flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-light-primary transition-all duration-state-change ease-state-change'
                }
              >
                <div>
                  <div className="relative overflow-hidden">
                    <img
                      src={getMenuImage(item, idx)}
                      alt={item.menu}
                      className="w-full h-44 object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                    />
                    {isSelected && (
                      <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-light-secondary-container text-light-on-secondary-container px-2.5 py-0.5 font-label text-label-sm shadow-sm">
                        <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                          auto_awesome
                        </span>
                        AI 선택
                      </span>
                    )}
                  </div>
                  <div className="p-gutter-lg pb-gutter-sm flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface">
                        {item.restaurant} · {item.name}
                      </span>
                      <span className="font-mono text-mono-sm tabular-nums text-light-secondary font-medium whitespace-nowrap">
                        {item.id}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <h3 className="font-title text-title-lg text-light-on-surface text-balance">
                        {item.menu}
                      </h3>
                      <span className="font-mono text-title-lg font-bold tabular-nums text-light-primary whitespace-nowrap">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.date} · {item.campus}캠퍼스 · {item.meal}
                    </p>
                  </div>
                </div>
                <footer className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-gutter-xs">
                  <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-tertiary">
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      verified
                    </span>
                    출처: {sourceLabel}
                  </span>
                </footer>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
