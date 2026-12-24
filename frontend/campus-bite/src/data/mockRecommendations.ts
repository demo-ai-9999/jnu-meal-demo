import type { ExecutionMode, MenuRow, PresetPrompt } from '../types/recommend'

export const DEMO_EXAMPLE_QUESTION =
  '2027-01-07 용봉캠퍼스 점심을 6천 원 이하로 찾아 줘. 두부를 좋아하고 우동은 피하고 싶어.'

export const SAMPLE_DEFAULT_DATE = '2027-01-07'

export const EXECUTION_MODES: Array<{
  value: ExecutionMode
  label: string
  icon: string
}> = [
  { value: 'demo', label: '데모', icon: 'smart_display' },
  { value: 'sample', label: '가상', icon: 'science' },
  { value: 'official', label: '공식', icon: 'verified_user' },
]

export const PRESET_PROMPTS: PresetPrompt[] = [
  {
    id: 'sample-ok',
    mode: 'sample',
    label: '가상 · 6천원 이하 두부 선호',
    prompt: DEMO_EXAMPLE_QUESTION,
  },
  {
    id: 'sample-clarify',
    mode: 'sample',
    label: '가상 · 조건 누락(clarify)',
    prompt: '용봉캠퍼스에서 점심 추천해 줘.',
  },
  {
    id: 'sample-nomatch',
    mode: 'sample',
    label: '가상 · 예산 초과(no_match)',
    prompt: '2027-01-07 용봉캠퍼스 점심을 5000원 이하로 찾아 줘.',
  },
  {
    id: 'official-today',
    mode: 'official',
    label: '공식 · 오늘 용봉 6천원 이하',
    prompt: '오늘 용봉캠퍼스 점심은 6000원 이하로 추천해 줘.',
  },
]

const FALLBACK_IMAGES = [
  '/images/image_2.png',
  '/images/image_3.png',
  '/images/image_4.png',
]

export function getMenuImage(row: Pick<MenuRow, 'name' | 'menu'>, index = 0): string {
  const text = `${row.name} ${row.menu}`
  if (/두부|찌개|국|탕/.test(text)) return '/images/image_2.png'
  if (/제육|덮밥|비빔|카레|우동|면/.test(text)) return '/images/image_3.png'
  if (/돈까스|닭|구이|불고기|고기/.test(text)) return '/images/image_4.png'
  return FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
}

export function formatPrice(price: number | null): string {
  if (price === null || Number.isNaN(price)) return '가격 상이'
  return `${price.toLocaleString('ko-KR')}원`
}

export function maskReceipt(receipt: string): string {
  if (receipt.length <= 8) return receipt
  return `${receipt.slice(0, 8)}••••`
}

export function getTodayIsoDate(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
