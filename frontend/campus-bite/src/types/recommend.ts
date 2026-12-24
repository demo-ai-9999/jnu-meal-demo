export type AppTab = 'search' | 'ai'

export type ExecutionMode = 'demo' | 'sample' | 'official'

export type MealType = '조식' | '중식' | '석식'

export type RecommendStatus =
  | 'clarify'
  | 'no_data'
  | 'no_match'
  | 'ready'
  | 'search_only'
  | 'rejected'
  | 'verified'

export type ApiInspectorTab = 'response' | 'request' | 'headers'

export interface ExtractedConditions {
  campus: string | null
  day: string | null
  meal: MealType | null
  budget: number | null
  restaurant: string
  prefer: string[]
  avoid: string[]
}

export interface MenuRow {
  date: string
  campus: string
  restaurant: string
  meal: string
  name: string
  menu: string
  price: number | null
}

export interface CandidateRow extends MenuRow {
  id: string
}

export interface RecommendResponse {
  status: RecommendStatus
  conditions: ExtractedConditions
  demo_question?: string
  source?: string
  fetched_at?: string
  candidates?: CandidateRow[]
  unknown?: string[]
  over_budget?: number
  selected?: CandidateRow
  reason?: string
  remaining?: number
  receipt?: string
  storage_warning?: string
  message?: string
}

export interface FeedbackResponse {
  payload: {
    selected: CandidateRow
    reason: string
    source: string
    fetched_at: string
    saved_at: string
  }
  rating: number | null
}

export interface MenuSearchQuery {
  day: string
  campus: string
  meal: string
  restaurant: string
  budget: string
  sample: boolean
}

export interface MenusListResponse {
  source: string
  fetched_at: string
  count: number
  rows: MenuRow[]
}

export interface MenusBudgetResponse {
  source: string
  fetched_at: string
  items: MenuRow[]
  unknown: string[]
  over_budget: number
}

export type MenusApiResponse = MenusListResponse | MenusBudgetResponse

export interface NormalizedMenusResult {
  source: string
  fetched_at: string
  rows: MenuRow[]
  unknown: string[]
  over_budget: number
}

export interface ApiTrace {
  method: string
  url: string
  status: number
  ok: boolean
  headers: Record<string, string>
  requestBody?: unknown
  responseBody: unknown
}

export interface PresetPrompt {
  id: string
  mode: ExecutionMode
  label: string
  prompt: string
}
