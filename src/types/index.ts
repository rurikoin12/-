export type Dimension = 'values' | 'talents' | 'passion'
export type DimensionPhase = 'discovery' | 'refinement' | 'done'
export type AppPhase = 'discovery' | 'refinement' | 'synthesis' | 'done'

export interface Message {
  role: 'user' | 'assistant'
  content: string
}

export interface Question {
  id: string
  dimension: Dimension
  angle: string
  text: string
  isCore: boolean // 书里5个核心问题 vs 49道扩展池
}

export interface QuestionSession {
  questionId: string
  messages: Message[]
  summary: string
  completed: boolean
}

export interface DimensionState {
  phase: DimensionPhase
  sessions: Record<string, QuestionSession>
  activeQuestionId: string | null
  refinementMessages: Message[]
  coreInsight: string
}

export interface Settings {
  baseUrl: string
  apiKey: string
  model: string
}

export interface AppState {
  phase: AppPhase
  activeDimension: Dimension
  dimensions: Record<Dimension, DimensionState>
  synthesisMessages: Message[]
  finalStatement: string
  settings: Settings
}
