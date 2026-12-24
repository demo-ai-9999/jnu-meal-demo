import { useState } from 'react'
import type { ApiInspectorTab, ApiTrace } from '../types/recommend'

interface ApiInspectorProps {
  trace: ApiTrace | null
}

const TABS: Array<{ value: ApiInspectorTab; label: string }> = [
  { value: 'response', label: 'Response JSON' },
  { value: 'request', label: 'Request' },
  { value: 'headers', label: 'Headers' },
]

export function ApiInspector({ trace }: ApiInspectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<ApiInspectorTab>('response')

  const codeText = !trace
    ? '아직 API 요청 기록이 없습니다.'
    : activeTab === 'response'
      ? JSON.stringify(trace.responseBody, null, 2)
      : activeTab === 'request'
        ? JSON.stringify(
            {
              method: trace.method,
              url: trace.url,
              ...(trace.requestBody !== undefined ? { body: trace.requestBody } : {}),
            },
            null,
            2,
          )
        : JSON.stringify(trace.headers, null, 2)

  return (
    <section
      aria-label="교육용 API 인스펙터"
      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden shadow-sm"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="api-inspector-body"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-gutter-lg py-gutter-md bg-light-surface-container-low hover:bg-light-surface-variant/60 flex items-center justify-between gap-gutter-md text-left transition-colors duration-state-change ease-state-change"
      >
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span
            className="material-symbols-outlined text-body-lg text-light-primary"
            aria-hidden="true"
          >
            terminal
          </span>
          <span className="font-title text-title-md text-light-on-surface">
            교육용 API 인스펙터
          </span>
          <span className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-2.5 py-0.5 font-mono text-mono-sm text-light-on-surface-variant">
            {trace ? `${trace.method} ${trace.url}` : 'GET /api/menus · POST /api/recommend · /api/feedback'}
          </span>
        </div>
        <span
          className={`material-symbols-outlined text-body-lg text-light-on-surface-variant transition-transform duration-surface-enter ease-surface-enter${isOpen ? ' rotate-180' : ''}`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      {isOpen && (
        <div
          id="api-inspector-body"
          className="border-t border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div
              className="inline-flex rounded-full bg-light-surface-container-low border border-light-outline-variant p-1 gap-1"
              role="tablist"
              aria-label="API 인스펙터 탭"
            >
              {TABS.map((tab) => {
                const isActive = activeTab === tab.value
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.value)}
                    className={
                      isActive
                        ? 'rounded-full bg-light-primary text-light-on-primary px-3 py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change'
                        : 'rounded-full text-light-on-surface-variant hover:bg-light-surface-variant px-3 py-1 font-label text-label-sm transition-colors duration-state-change ease-state-change'
                    }
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
            {trace && (
              <span
                className={`font-mono text-mono-sm ${
                  trace.ok ? 'text-light-tertiary' : 'text-light-error'
                }`}
              >
                Status: {trace.status === 0 ? 'NETWORK ERROR' : trace.status}
              </span>
            )}
          </div>

          <pre className="rounded bg-light-surface p-gutter-md border border-light-outline-variant font-mono text-mono-sm text-light-on-surface overflow-x-auto max-h-72 leading-relaxed">
            {codeText}
          </pre>
        </div>
      )}
    </section>
  )
}
