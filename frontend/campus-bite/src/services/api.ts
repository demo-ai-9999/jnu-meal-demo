import { maskReceipt } from '../data/mockRecommendations'
import type {
  ApiTrace,
  ExecutionMode,
  FeedbackResponse,
  MenuSearchQuery,
  MenusApiResponse,
  NormalizedMenusResult,
  RecommendResponse,
} from '../types/recommend'

const RECEIPT_STORAGE_KEY = 'campusbite_step09_receipt'

export class ApiError extends Error {
  status: number
  trace?: ApiTrace

  constructor(message: string, status: number, trace?: ApiTrace) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.trace = trace
  }
}

export interface ApiCallResult<T> {
  data: T
  trace: ApiTrace
}

function extractDetail(body: unknown, fallback: string): string {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail: unknown }).detail
    if (typeof detail === 'string' && detail.trim()) return detail
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as { msg?: string }
      if (first?.msg) return first.msg
    }
  }
  return fallback
}

async function requestJson<T>(
  method: 'GET' | 'POST',
  url: string,
  options?: {
    headers?: Record<string, string>
    maskedHeaders?: Record<string, string>
    body?: unknown
  },
): Promise<ApiCallResult<T>> {
  const headers: Record<string, string> = { ...(options?.headers ?? {}) }
  const displayHeaders: Record<string, string> = {
    ...(options?.maskedHeaders ?? headers),
  }

  let bodyText: string | undefined
  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    displayHeaders['Content-Type'] = 'application/json'
    bodyText = JSON.stringify(options.body)
  }

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: bodyText,
    })
  } catch {
    const trace: ApiTrace = {
      method,
      url,
      status: 0,
      ok: false,
      headers: displayHeaders,
      requestBody: options?.body,
      responseBody: { error: '백엔드 서버에 연결할 수 없습니다.' },
    }
    throw new ApiError(
      '로컬 FastAPI 서버(http://127.0.0.1:8000)에 연결할 수 없습니다. 백엔드가 실행 중인지 확인해 주세요.',
      0,
      trace,
    )
  }

  let parsedBody: unknown = null
  const text = await response.text()
  if (text) {
    try {
      parsedBody = JSON.parse(text)
    } catch {
      parsedBody = { raw: text }
    }
  }

  const trace: ApiTrace = {
    method,
    url,
    status: response.status,
    ok: response.ok,
    headers: displayHeaders,
    requestBody: options?.body,
    responseBody: parsedBody,
  }

  if (!response.ok) {
    const fallback = `요청이 실패했습니다 (HTTP ${response.status}).`
    throw new ApiError(extractDetail(parsedBody, fallback), response.status, trace)
  }

  return { data: parsedBody as T, trace }
}

export async function postRecommend(
  mode: ExecutionMode,
  question: string,
): Promise<ApiCallResult<RecommendResponse>> {
  const body = {
    mode,
    question: mode === 'demo' ? '' : question.trim(),
  }
  return requestJson<RecommendResponse>('POST', '/api/recommend', { body })
}

export async function postFeedback(
  receipt: string,
  rating: number,
): Promise<ApiCallResult<FeedbackResponse>> {
  return requestJson<FeedbackResponse>('POST', '/api/feedback', {
    headers: { receipt },
    maskedHeaders: { receipt: maskReceipt(receipt) },
    body: { rating },
  })
}

export async function getFeedback(
  receipt: string,
): Promise<ApiCallResult<FeedbackResponse>> {
  return requestJson<FeedbackResponse>('GET', '/api/feedback', {
    headers: { receipt },
    maskedHeaders: { receipt: maskReceipt(receipt) },
  })
}

export async function getMenus(
  query: MenuSearchQuery,
): Promise<ApiCallResult<NormalizedMenusResult>> {
  const params = new URLSearchParams()
  params.set('day', query.day)
  if (query.campus) params.set('campus', query.campus)
  if (query.meal) params.set('meal', query.meal)
  if (query.restaurant.trim()) params.set('restaurant', query.restaurant.trim())
  if (query.sample) params.set('sample', 'true')
  const trimmedBudget = query.budget.trim()
  if (trimmedBudget !== '') params.set('budget', trimmedBudget)

  const url = `/api/menus?${params.toString()}`
  const { data, trace } = await requestJson<MenusApiResponse>('GET', url)

  if ('items' in data) {
    return {
      data: {
        source: data.source,
        fetched_at: data.fetched_at,
        rows: data.items,
        unknown: data.unknown,
        over_budget: data.over_budget,
      },
      trace,
    }
  }

  return {
    data: {
      source: data.source,
      fetched_at: data.fetched_at,
      rows: data.rows,
      unknown: [],
      over_budget: 0,
    },
    trace,
  }
}

export function saveReceiptToStorage(receipt: string): void {
  try {
    window.localStorage.setItem(RECEIPT_STORAGE_KEY, receipt)
  } catch {
    // localStorage 접근이 제한된 환경은 무시
  }
}

export function loadReceiptFromStorage(): string | null {
  try {
    return window.localStorage.getItem(RECEIPT_STORAGE_KEY)
  } catch {
    return null
  }
}
