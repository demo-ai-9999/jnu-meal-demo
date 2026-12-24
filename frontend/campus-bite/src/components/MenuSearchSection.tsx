import { useState, type FormEvent } from 'react'
import {
  SAMPLE_DEFAULT_DATE,
  formatPrice,
  getMenuImage,
  getTodayIsoDate,
} from '../data/mockRecommendations'
import { ApiError, getMenus } from '../services/api'
import type {
  ApiTrace,
  MenuSearchQuery,
  NormalizedMenusResult,
} from '../types/recommend'
import { StatusBanner } from './StatusBanner'

interface MenuSearchSectionProps {
  onTrace: (trace: ApiTrace) => void
  onCampusLabelChange: (label: string) => void
}

const INITIAL_QUERY: MenuSearchQuery = {
  day: SAMPLE_DEFAULT_DATE,
  campus: '용봉',
  meal: '중식',
  restaurant: '',
  budget: '6000',
  sample: true,
}

export function MenuSearchSection({
  onTrace,
  onCampusLabelChange,
}: MenuSearchSectionProps) {
  const [query, setQuery] = useState<MenuSearchQuery>(INITIAL_QUERY)
  const [result, setResult] = useState<NormalizedMenusResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function runSearch(target: MenuSearchQuery) {
    setIsLoading(true)
    setError(null)
    try {
      const { data, trace } = await getMenus(target)
      setResult(data)
      onTrace(trace)
      onCampusLabelChange(target.campus ? `${target.campus}캠퍼스` : '전체 캠퍼스')
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        if (err.trace) onTrace(err.trace)
      } else {
        setError('식단 조회 중 알 수 없는 오류가 발생했습니다.')
      }
      setResult(null)
    } finally {
      setIsLoading(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void runSearch(query)
  }

  function handleToggleSample(checked: boolean) {
    setQuery((prev) => ({
      ...prev,
      sample: checked,
      day: checked ? SAMPLE_DEFAULT_DATE : getTodayIsoDate(),
    }))
  }

  function handleReset() {
    setQuery(INITIAL_QUERY)
    void runSearch(INITIAL_QUERY)
  }

  const isSourceUrl = Boolean(result && /^https?:\/\//.test(result.source))

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Search Hero & Form */}
      <section
        aria-label="학식 조건 검색"
        className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg shadow-sm"
      >
        <div className="flex flex-col gap-gutter-sm">
          <div className="inline-flex self-start items-center gap-gutter-xs rounded-full bg-light-secondary-container px-gutter-md py-gutter-xs">
            <span
              className="material-symbols-outlined text-body-md text-light-on-secondary-container"
              aria-hidden="true"
            >
              tune
            </span>
            <span className="font-label text-label-md text-light-on-secondary-container">
              GET /api/menus · 직접 조건 검색
            </span>
          </div>
          <h1 className="font-display text-headline-lg lg:text-display-lg text-light-on-surface text-balance">
            조건을 직접 선택해{' '}
            <span className="text-light-primary whitespace-nowrap">식단을 조회</span>
            하세요
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            가상 식단(<code>sample=true</code>, 기준일 2027-01-07)은 Gemini 키 없이도
            바로 검색할 수 있습니다. 공식 식단을 조회하려면 체크를 해제하세요.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md lg:p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-gutter-md items-end">
            <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">날짜</span>
              <input
                type="date"
                required
                value={query.day}
                onChange={(e) => setQuery((p) => ({ ...p, day: e.target.value }))}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-sm font-mono text-mono-md tabular-nums text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">캠퍼스</span>
              <select
                value={query.campus}
                onChange={(e) => setQuery((p) => ({ ...p, campus: e.target.value }))}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="">전체 캠퍼스</option>
                <option value="용봉">용봉캠퍼스</option>
                <option value="학동">학동캠퍼스</option>
                <option value="여수">여수캠퍼스</option>
              </select>
            </label>

            <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">끼니</span>
              <select
                value={query.meal}
                onChange={(e) => setQuery((p) => ({ ...p, meal: e.target.value }))}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="">전체</option>
                <option value="조식">조식</option>
                <option value="중식">중식</option>
                <option value="석식">석식</option>
              </select>
            </label>

            <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                식당명 (부분 일치)
              </span>
              <input
                type="text"
                placeholder="예: 가식당"
                value={query.restaurant}
                onChange={(e) =>
                  setQuery((p) => ({ ...p, restaurant: e.target.value }))
                }
                className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <label className="lg:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface">
                최대 예산 (원)
              </span>
              <input
                type="number"
                min="0"
                step="500"
                placeholder="예: 6000"
                value={query.budget}
                onChange={(e) => setQuery((p) => ({ ...p, budget: e.target.value }))}
                className="w-full rounded border border-light-outline-variant bg-light-surface px-gutter-sm py-gutter-sm font-mono text-mono-md tabular-nums text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <div className="lg:col-span-2 flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="조건 초기화"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-sm text-light-on-surface-variant hover:bg-light-surface-variant hover:text-light-on-surface active:rotate-45 transition-all duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  refresh
                </span>
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded bg-light-primary hover:bg-light-primary-container disabled:opacity-60 px-gutter-md py-gutter-sm font-label text-label-lg text-light-on-primary shadow-sm active:scale-[0.98] transition-all duration-state-change ease-state-change whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  search
                </span>
                <span>{isLoading ? '조회 중' : '검색'}</span>
              </button>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 self-start cursor-pointer">
            <input
              type="checkbox"
              checked={query.sample}
              onChange={(e) => handleToggleSample(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary/30"
            />
            <span className="font-label text-label-md text-light-on-surface-variant">
              가상 식단(<code>sample=true</code>, 기준일 2027-01-07) 사용
            </span>
          </label>
        </form>
      </section>

      {/* Error */}
      {error && (
        <StatusBanner
          status="error"
          message={error}
          actionLabel="다시 검색"
          onAction={() => void runSearch(query)}
        />
      )}

      {/* Results */}
      {result && (
        <section aria-label="조건 검색 결과" className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                조회된 학식 메뉴{' '}
                <span className="font-mono tabular-nums text-light-primary">
                  {result.rows.length}
                </span>
                건
              </h2>
              <span className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-body text-body-sm text-light-on-surface-variant">
                출처:{' '}
                {isSourceUrl ? (
                  <a
                    href={result.source}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-light-primary"
                  >
                    전남대 공식 식단표
                  </a>
                ) : (
                  result.source
                )}
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              조회 시각: {result.fetched_at.replace('T', ' ')}
            </span>
          </div>

          {(result.over_budget > 0 || result.unknown.length > 0) && (
            <div className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
              {result.over_budget > 0 && (
                <span>
                  예산 초과 제외:{' '}
                  <strong className="text-light-on-surface">{result.over_budget}건</strong>
                </span>
              )}
              {result.unknown.length > 0 && (
                <span>
                  가격 미확인 식당:{' '}
                  <strong className="text-light-on-surface">
                    {result.unknown.join(', ')}
                  </strong>
                </span>
              )}
            </div>
          )}

          {result.rows.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant shadow-sm">
              조건에 맞는 학식 메뉴가 없습니다. 날짜·캠퍼스·예산을 조정해 다시 검색해
              보세요.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
              {result.rows.map((row, idx) => (
                <article
                  key={`${row.date}-${row.campus}-${row.restaurant}-${row.name}-${idx}`}
                  className="group h-full flex flex-col justify-between rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-md hover:border-light-primary transition-all duration-state-change ease-state-change"
                >
                  <div>
                    <div className="overflow-hidden">
                      <img
                        src={getMenuImage(row, idx)}
                        alt={row.menu}
                        className="w-full h-44 object-cover transition-transform duration-surface-enter ease-surface-enter group-hover:scale-105"
                      />
                    </div>
                    <div className="p-gutter-lg pb-gutter-sm flex flex-col gap-gutter-sm">
                      <div className="flex items-center justify-between gap-gutter-xs">
                        <span className="rounded-full bg-light-surface-variant px-gutter-sm py-gutter-xs font-label text-label-md text-light-on-surface">
                          {row.restaurant} · {row.name}
                        </span>
                        <span className="font-mono text-mono-sm text-light-secondary font-medium">
                          {row.meal}
                        </span>
                      </div>
                      <div className="flex items-start justify-between gap-gutter-sm">
                        <h3 className="font-title text-title-lg text-light-on-surface text-balance">
                          {row.menu}
                        </h3>
                        <span className="font-mono text-title-lg font-bold tabular-nums text-light-primary whitespace-nowrap">
                          {formatPrice(row.price)}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {row.date} · {row.campus}캠퍼스
                      </p>
                    </div>
                  </div>
                  <footer className="px-gutter-lg py-gutter-sm bg-light-surface-container-low border-t border-light-outline-variant flex items-center justify-between gap-gutter-xs">
                    <span className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-light-tertiary">
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                        verified
                      </span>
                      {isSourceUrl ? '전남대 공식 식단표' : result.source}
                    </span>
                  </footer>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {!result && !error && !isLoading && (
        <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant">
          위의 <strong>검색</strong> 버튼을 눌러 로컬 FastAPI(<code>GET /api/menus</code>)에서
          식단을 조회해 보세요.
        </div>
      )}
    </div>
  )
}
