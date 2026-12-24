import { formatPrice } from '../data/mockRecommendations'
import type { ExtractedConditions } from '../types/recommend'

interface ExtractedConditionsBarProps {
  conditions: ExtractedConditions
}

export function ExtractedConditionsBar({ conditions }: ExtractedConditionsBarProps) {
  const missingLabels: string[] = []
  if (!conditions.day) missingLabels.push('날짜')
  if (!conditions.campus) missingLabels.push('캠퍼스')
  if (!conditions.meal) missingLabels.push('끼니')

  const extractedCount =
    (conditions.day ? 1 : 0) +
    (conditions.campus ? 1 : 0) +
    (conditions.meal ? 1 : 0) +
    (conditions.budget !== null ? 1 : 0) +
    (conditions.restaurant ? 1 : 0) +
    conditions.prefer.length +
    conditions.avoid.length

  const summary =
    missingLabels.length > 0
      ? `필수 조건(${missingLabels.join(' · ')})이 누락되었습니다`
      : `자연어 문장에서 ${extractedCount}개의 조건을 구조화했습니다`

  return (
    <section aria-label="AI가 추출한 검색 조건" className="flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md text-light-on-surface flex items-center gap-gutter-xs">
          <span
            className="material-symbols-outlined text-body-lg text-light-primary"
            aria-hidden="true"
          >
            filter_alt
          </span>
          추출된 조건 (Extracted Conditions)
        </h2>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {summary}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        {conditions.day ? (
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              calendar_today
            </span>
            {conditions.day}
          </span>
        ) : (
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dashed border-light-outline px-gutter-md py-gutter-xs font-label text-label-md text-light-outline">
            날짜 누락
          </span>
        )}

        {conditions.campus ? (
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              location_on
            </span>
            {conditions.campus.endsWith('캠퍼스')
              ? conditions.campus
              : `${conditions.campus}캠퍼스`}
          </span>
        ) : (
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dashed border-light-outline px-gutter-md py-gutter-xs font-label text-label-md text-light-outline">
            캠퍼스 누락
          </span>
        )}

        {conditions.meal ? (
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              wb_sunny
            </span>
            {conditions.meal}
          </span>
        ) : (
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-dashed border-light-outline px-gutter-md py-gutter-xs font-label text-label-md text-light-outline">
            끼니 누락
          </span>
        )}

        {conditions.restaurant && (
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              storefront
            </span>
            {conditions.restaurant}
          </span>
        )}

        {conditions.budget !== null && (
          <span className="inline-flex items-center gap-gutter-xs rounded-full bg-light-surface-variant px-gutter-md py-gutter-xs font-mono text-label-md tabular-nums text-light-on-surface">
            <span
              className="material-symbols-outlined text-body-md text-light-primary"
              aria-hidden="true"
            >
              payments
            </span>
            {formatPrice(conditions.budget)} 이하
          </span>
        )}

        {conditions.prefer.map((item) => (
          <span
            key={`prefer-${item}`}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-light-tertiary-container/15 border border-light-tertiary-container/30 px-gutter-md py-gutter-xs font-label text-label-md text-light-tertiary"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              thumb_up
            </span>
            선호: {item}
          </span>
        ))}

        {conditions.avoid.map((item) => (
          <span
            key={`avoid-${item}`}
            className="inline-flex items-center gap-gutter-xs rounded-full bg-light-error-container border border-light-error/25 px-gutter-md py-gutter-xs font-label text-label-md text-light-on-error-container"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              block
            </span>
            회피: {item}
          </span>
        ))}
      </div>
    </section>
  )
}
