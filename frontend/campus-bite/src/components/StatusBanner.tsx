import type { RecommendStatus } from '../types/recommend'

interface StatusBannerProps {
  status: Exclude<RecommendStatus, 'verified' | 'ready'> | 'error'
  message?: string
  onAction: () => void
  actionLabel?: string
}

export function StatusBanner({
  status,
  message,
  onAction,
  actionLabel,
}: StatusBannerProps) {
  if (status === 'clarify') {
    return (
      <div className="rounded-md bg-light-surface-container-low border border-light-secondary-container p-gutter-lg flex items-start gap-gutter-md shadow-sm">
        <div className="w-10 h-10 rounded-full bg-light-secondary-container/30 text-light-secondary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            help
          </span>
        </div>
        <div className="flex-1 flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-secondary">
              필수 조건이 부족합니다 (clarify)
            </h3>
            <span className="rounded-full bg-light-secondary-container/30 px-2.5 py-0.5 font-label text-label-sm text-light-on-secondary-container">
              추가 입력 필요
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface max-w-prose">
            {message ||
              '날짜, 캠퍼스, 끼니 정보를 모두 포함해 다시 질문해 주세요.'}
          </p>
          <div className="pt-gutter-xs">
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-variant transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                edit
              </span>
              {actionLabel ?? '데모 예시로 돌아가기'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (status === 'search_only') {
    return (
      <div className="rounded-md bg-light-surface-container-low border border-light-secondary-container p-gutter-lg flex items-start gap-gutter-md shadow-sm">
        <div className="w-10 h-10 rounded-full bg-light-secondary-container/30 text-light-secondary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            warning
          </span>
        </div>
        <div className="flex-1 flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-secondary">
              검색 후보만 반환되었습니다 (search_only)
            </h3>
            <span className="rounded-full bg-light-secondary-container/30 px-2.5 py-0.5 font-label text-label-sm text-light-on-secondary-container">
              추천 모델 폴백
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface max-w-prose">
            {message ||
              '추천 모델 호출에 실패해 검증된 식단 후보 목록만 먼저 보여 드립니다.'}
          </p>
        </div>
      </div>
    )
  }

  if (status === 'no_data' || status === 'no_match') {
    const isNoData = status === 'no_data'
    return (
      <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex items-start gap-gutter-md shadow-sm">
        <div className="w-10 h-10 rounded-full bg-light-surface-container text-light-on-surface-variant flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            no_meals
          </span>
        </div>
        <div className="flex-1 flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface">
              {isNoData
                ? '게시된 식단에서 조건을 찾지 못했습니다 (no_data)'
                : '예산에 맞는 식단이 없습니다 (no_match)'}
            </h3>
            <span className="rounded-full bg-light-surface-variant px-2.5 py-0.5 font-label text-label-sm text-light-on-surface-variant">
              {isNoData ? '데이터 없음' : '예산 초과 · 미확인'}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            {message ||
              '해당 조건의 메뉴가 없거나 가격 확인이 되지 않았습니다. 날짜나 예산을 조정해 보세요.'}
          </p>
          <div className="pt-gutter-xs">
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-variant transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                restart_alt
              </span>
              {actionLabel ?? '데모 예시로 돌아가기'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-md bg-light-error-container border border-light-error p-gutter-lg flex items-start gap-gutter-md shadow-sm">
      <div className="w-10 h-10 rounded-full bg-light-error text-light-on-error flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          {status === 'rejected' ? 'gpp_bad' : 'cloud_off'}
        </span>
      </div>
      <div className="flex-1 flex flex-col gap-gutter-xs">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <h3 className="font-title text-title-md text-light-on-error-container">
            {status === 'rejected'
              ? '서버 검증에서 추천이 거부되었습니다 (rejected)'
              : '요청을 처리하지 못했습니다'}
          </h3>
          <span className="rounded-full bg-light-error px-2.5 py-0.5 font-label text-label-sm text-light-on-error">
            {status === 'rejected' ? '환각 차단됨' : '연결 / 서버 오류'}
          </span>
        </div>
        <p className="font-body text-body-md text-light-on-error-container max-w-prose">
          {message ||
            '백엔드 응답을 확인하는 중 문제가 발생했습니다. 서버 실행 상태를 점검해 주세요.'}
        </p>
        <div className="pt-gutter-xs">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-gutter-xs rounded border border-light-error/30 bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-error-container hover:bg-light-surface transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              refresh
            </span>
            {actionLabel ?? '다시 시도하기'}
          </button>
        </div>
      </div>
    </div>
  )
}
