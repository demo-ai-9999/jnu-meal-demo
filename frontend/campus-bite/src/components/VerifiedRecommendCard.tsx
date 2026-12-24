import { formatPrice, getMenuImage } from '../data/mockRecommendations'
import type { CandidateRow } from '../types/recommend'

interface VerifiedRecommendCardProps {
  selected: CandidateRow
  reason?: string
  remaining?: number
  source?: string
  fetchedAt?: string
}

export function VerifiedRecommendCard({
  selected,
  reason,
  remaining,
  source,
  fetchedAt,
}: VerifiedRecommendCardProps) {
  const isSourceUrl = Boolean(source && /^https?:\/\//.test(source))

  return (
    <article className="group rounded-md border-2 border-light-tertiary bg-light-surface-container-lowest shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 transition-all duration-surface-enter ease-surface-enter">
      {/* Left Photo (4 cols) */}
      <div className="md:col-span-4 relative overflow-hidden bg-light-surface-container-low">
        <img
          src={getMenuImage(selected, 0)}
          alt={selected.menu}
          className="w-full h-52 md:h-full object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-gutter-xs rounded-full bg-light-tertiary-container text-light-on-tertiary-container px-3 py-1 font-label text-label-md shadow-sm">
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            verified
          </span>
          서버 검증 완료
        </span>
      </div>

      {/* Right Content (8 cols) */}
      <div className="md:col-span-8 p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-sm">
          {/* Top Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
              {selected.restaurant} · {selected.name} ({selected.id})
            </span>
            {remaining !== undefined && (
              <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-secondary-container/30 px-gutter-md py-gutter-xs font-mono text-mono-sm font-medium tabular-nums text-light-on-secondary-container">
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  savings
                </span>
                남은 예산 {remaining >= 0 ? `+${formatPrice(remaining)}` : formatPrice(remaining)}
              </span>
            )}
          </div>

          {/* Title & Price */}
          <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm pt-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface text-balance">
              {selected.menu}
            </h2>
            <span className="font-mono text-headline-md font-bold tabular-nums text-light-primary whitespace-nowrap">
              {formatPrice(selected.price)}
            </span>
          </div>

          <p className="font-body text-body-md text-light-on-surface-variant">
            {selected.date} · {selected.campus}캠퍼스 · {selected.meal}
          </p>

          {/* 추천 근거 박스 */}
          {reason && (
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-start gap-gutter-sm mt-gutter-xs">
              <span
                className="material-symbols-outlined text-body-lg text-light-primary mt-0.5 shrink-0"
                aria-hidden="true"
              >
                auto_awesome
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md text-light-on-surface">
                  AI 추천 근거
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                  {reason}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Attribution */}
        <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-tertiary">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              verified
            </span>
            출처:{' '}
            {isSourceUrl ? (
              <a
                href={source}
                target="_blank"
                rel="noreferrer"
                className="underline hover:text-light-primary transition-colors"
              >
                전남대 공식 식단표
              </a>
            ) : (
              source || '식단 출처 확인 중'
            )}
          </span>
          {fetchedAt && (
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
              조회 시각: {fetchedAt.replace('T', ' ')}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
