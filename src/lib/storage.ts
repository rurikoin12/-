import { AppState, Dimension, DimensionState, Settings } from '@/types'

const STORAGE_KEY = 'self-discovery-state'

const defaultDimensionState = (): DimensionState => ({
  phase: 'discovery',
  sessions: {},
  activeQuestionId: null,
  refinementMessages: [],
  coreInsight: '',
})

const defaultSettings: Settings = {
  baseUrl: 'https://api.deepseek.com',
  apiKey: '',
  model: 'deepseek-v4-flash',
}

export const defaultState: AppState = {
  phase: 'discovery',
  activeDimension: 'values',
  dimensions: {
    values: defaultDimensionState(),
    talents: defaultDimensionState(),
    passion: defaultDimensionState(),
  },
  synthesisMessages: [],
  finalStatement: '',
  settings: defaultSettings,
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return defaultState
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw) as Partial<AppState>
    // 合并默认值，防止旧数据缺字段
    return {
      ...defaultState,
      ...parsed,
      dimensions: {
        values: { ...defaultDimensionState(), ...parsed.dimensions?.values },
        talents: { ...defaultDimensionState(), ...parsed.dimensions?.talents },
        passion: { ...defaultDimensionState(), ...parsed.dimensions?.passion },
      },
      settings: { ...defaultSettings, ...parsed.settings },
    }
  } catch {
    return defaultState
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function clearState(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STORAGE_KEY)
}

// 便捷函数：更新某个维度的状态
export function updateDimension(
  state: AppState,
  dimension: Dimension,
  update: Partial<DimensionState>
): AppState {
  return {
    ...state,
    dimensions: {
      ...state.dimensions,
      [dimension]: { ...state.dimensions[dimension], ...update },
    },
  }
}
