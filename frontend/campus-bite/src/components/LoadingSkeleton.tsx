interface LoadingSkeletonProps {
  stepLabel: string
}

export function LoadingSkeleton({ stepLabel }: LoadingSkeletonProps) {
  return (
    <section
      aria-label="AI 추천 처리 중"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md shadow-sm"
    >
      <div className="flex items-center gap-gutter-sm">
        <span
          className="material-symbols-outlined text-headline-md text-light-primary animate-spin"
          aria-hidden="true"
        >
          progress_activity
        </span>
        <span className="font-title text-title-md text-light-on-surface">{stepLabel}</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg">
        <div className="md:col-span-4 h-48 rounded bg-light-surface-container animate-pulse" />
        <div className="md:col-span-8 flex flex-col gap-gutter-md justify-center">
          <div className="h-6 w-1/3 rounded bg-light-surface-container animate-pulse" />
          <div className="h-8 w-2/3 rounded bg-light-surface-container animate-pulse" />
          <div className="h-20 w-full rounded bg-light-surface-container animate-pulse" />
        </div>
      </div>
    </section>
  )
}
