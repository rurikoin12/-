'use client'

import { useEffect, useRef, useState } from 'react'
import { AppState, Dimension, Message } from '@/types'
import {
  buildDiscoverySystemPrompt,
  buildRefinementSystemPrompt,
  buildSummarizePrompt,
  buildSynthesisSystemPrompt,
} from '@/lib/prompts'
import {
  getCoreQuestions,
  getExtendedQuestions,
  getQuestionById,
  DIMENSION_LABELS,
} from '@/lib/questions'
import { updateDimension } from '@/lib/storage'

interface Props {
  state: AppState
  onStateChange: (state: AppState) => void
  onStartRefinement?: (dimension: Dimension) => void
}

const WELCOME_MESSAGE = `你好，我是你的自我认知教练。

我们会通过对话，一起挖掘三件事：
  · 你真正在乎什么（价值观）
  · 你天生擅长什么（才能）
  · 什么让你停不下来（热情）

把这三件事交叉起来，找到你真正想做的事。

从第一个话题开始——
你最尊敬的人是谁？他身上哪一点最打动你，让你觉得「我也想这样活」？`

function isFirstVisit(state: AppState): boolean {
  const values = state.dimensions.values
  return Object.keys(values.sessions).length === 0 && values.refinementMessages.length === 0
}

export default function ChatArea({ state, onStateChange }: Props) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streamingContent, setStreamingContent] = useState('')
  const [readyDismissed, setReadyDismissed] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const dim = state.activeDimension
  const dimState = state.dimensions[dim]
  const activeQId = dimState.activeQuestionId
  const activeSession = activeQId ? dimState.sessions[activeQId] : null
  const isRefinement = dimState.phase === 'refinement'
  const isSynthesis = state.phase === 'synthesis' || state.phase === 'done'
  const firstVisit = isFirstVisit(state)

  const currentMessages: Message[] = isSynthesis
    ? state.synthesisMessages
    : isRefinement
    ? dimState.refinementMessages
    : activeSession?.messages ?? []

  const lastAiMsg = [...currentMessages].reverse().find((m) => m.role === 'assistant')
  const showReady =
    !isRefinement &&
    !isSynthesis &&
    !readyDismissed &&
    !loading &&
    (lastAiMsg?.content.includes('[READY]') ?? false)

  useEffect(() => {
    setReadyDismissed(false)
  }, [activeQId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [currentMessages, streamingContent])

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [input])

  // 初始化：首次进入显示静态开场白；非首次则让 AI 开场
  useEffect(() => {
    if (isRefinement || isSynthesis) return
    if (activeQId) return
    const coreQs = getCoreQuestions(dim)
    if (coreQs.length === 0) return
    const firstQ = coreQs[0]

    if (firstVisit && dim === 'values') {
      const newSession = { questionId: firstQ.id, messages: [], summary: '', completed: false }
      const newSessions = { ...dimState.sessions, [firstQ.id]: newSession }
      onStateChange(updateDimension(state, dim, {
        activeQuestionId: firstQ.id,
        sessions: newSessions,
      }))
    } else {
      startQuestion(firstQ.id)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dim])

  // 提炼阶段自动触发第一条 AI 消息
  useEffect(() => {
    if (!isRefinement) return
    if (dimState.refinementMessages.length > 0) return
    if (loading) return

    const summaries = getCoreQuestions(dim)
      .map((q) => dimState.sessions[q.id]?.summary)
      .filter(Boolean) as string[]

    if (summaries.length === 0) return

    streamAI([], buildRefinementSystemPrompt(dim, summaries), state)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRefinement, dim])

  async function startQuestion(questionId: string) {
    const q = getQuestionById(questionId)
    if (!q) return

    const existingSession = dimState.sessions[questionId]
    if (existingSession && existingSession.messages.length > 0) {
      onStateChange(updateDimension(state, dim, { activeQuestionId: questionId }))
      return
    }

    const newSession = { questionId, messages: [], summary: '', completed: false }
    const newSessions = { ...dimState.sessions, [questionId]: newSession }
    const newDimState = { ...dimState, activeQuestionId: questionId, sessions: newSessions }
    const newState = updateDimension(state, dim, newDimState)
    onStateChange(newState)
    await streamAI([], buildDiscoverySystemPrompt(dim, q.text), newState, questionId)
  }

  async function streamAI(
    messages: Message[],
    systemPrompt: string,
    currentState: AppState,
    questionId?: string
  ) {
    if (!currentState.settings.apiKey) {
      alert('请先填写 API Key')
      return
    }
    setLoading(true)
    setStreamingContent('')

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, systemPrompt, settings: currentState.settings }),
      })
      if (!res.ok) throw new Error(await res.text())

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        for (const line of chunk.split('\n').filter((l) => l.startsWith('data: '))) {
          const data = line.slice(6)
          if (data === '[DONE]') continue
          try {
            const delta = JSON.parse(data).choices?.[0]?.delta?.content ?? ''
            fullContent += delta
            setStreamingContent(fullContent)
          } catch { /* skip */ }
        }
      }
      setStreamingContent('')

      const aiMessage: Message = { role: 'assistant', content: fullContent }
      const isRefinementDone = fullContent.includes('[REFINEMENT_DONE]')
      const synthMatch = fullContent.match(/\[SYNTHESIS_DONE: (.+)\]/)

      if (isSynthesis) {
        const newMsgs = [...currentState.synthesisMessages, aiMessage]
        let next = { ...currentState, synthesisMessages: newMsgs }
        if (synthMatch) next = { ...next, finalStatement: synthMatch[1], phase: 'done' as const }
        onStateChange(next)
      } else if (isRefinement) {
        const newMsgs = [...currentState.dimensions[dim].refinementMessages, aiMessage]
        const update = isRefinementDone
          ? { refinementMessages: newMsgs, phase: 'done' as const }
          : { refinementMessages: newMsgs }
        onStateChange(updateDimension(currentState, dim, update))
      } else if (questionId) {
        const session = currentState.dimensions[dim].sessions[questionId]
        const updatedSession = {
          ...session,
          messages: [...session.messages, aiMessage],
          completed: fullContent.includes('[READY]') || session.completed,
        }
        onStateChange(updateDimension(currentState, dim, {
          sessions: { ...currentState.dimensions[dim].sessions, [questionId]: updatedSession },
        }))
      }
    } catch (err) {
      console.error(err)
      alert('AI 调用失败，请检查设置')
    } finally {
      setLoading(false)
    }
  }

  async function handleSend() {
    if (!input.trim() || loading) return
    const userMessage: Message = { role: 'user', content: input.trim() }
    setInput('')
    setReadyDismissed(false)

    if (isSynthesis) {
      const newMsgs = [...state.synthesisMessages, userMessage]
      const newState = { ...state, synthesisMessages: newMsgs }
      onStateChange(newState)
      const { values, talents, passion } = state.dimensions
      await streamAI(newMsgs, buildSynthesisSystemPrompt(values.coreInsight, talents.coreInsight, passion.coreInsight), newState)
    } else if (isRefinement) {
      const newMsgs = [...dimState.refinementMessages, userMessage]
      const newState = updateDimension(state, dim, { refinementMessages: newMsgs })
      onStateChange(newState)
      const summaries = getCoreQuestions(dim).map((q) => dimState.sessions[q.id]?.summary).filter(Boolean) as string[]
      await streamAI(newMsgs, buildRefinementSystemPrompt(dim, summaries), newState)
    } else if (activeQId) {
      const session = dimState.sessions[activeQId]
      const newMsgs = [...session.messages, userMessage]
      const updatedSession = { ...session, messages: newMsgs }
      const newState = updateDimension(state, dim, {
        sessions: { ...dimState.sessions, [activeQId]: updatedSession },
      })
      onStateChange(newState)
      const q = getQuestionById(activeQId)
      if (!q) return
      await streamAI(newMsgs, buildDiscoverySystemPrompt(dim, q.text), newState, activeQId)
    }
  }

  async function handleNextQuestion() {
    if (!activeQId) return
    const session = dimState.sessions[activeQId]
    const q = getQuestionById(activeQId)

    let latestState = state
    if (q && session.messages.length > 0 && !session.summary) {
      try {
        const res = await fetch('/api/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: buildSummarizePrompt(dim, q.text, session.messages), settings: state.settings }),
        })
        if (res.ok) {
          const { summary } = await res.json()
          const updatedSession = { ...session, summary, completed: true }
          latestState = updateDimension(state, dim, {
            sessions: { ...dimState.sessions, [activeQId]: updatedSession },
          })
          onStateChange(latestState)
        }
      } catch { /* 摘要失败也继续 */ }
    }

    const allQs = [...getCoreQuestions(dim), ...getExtendedQuestions(dim)]
    const idx = allQs.findIndex((q) => q.id === activeQId)
    const next = allQs[idx + 1]
    if (next) {
      const newDimState = { ...latestState.dimensions[dim], activeQuestionId: next.id }
      const newState = updateDimension(latestState, dim, newDimState)
      onStateChange(newState)
      await startQuestionWithState(next.id, newState)
    }
  }

  async function startQuestionWithState(questionId: string, currentState: AppState) {
    const q = getQuestionById(questionId)
    if (!q) return
    const existing = currentState.dimensions[dim].sessions[questionId]
    if (existing && existing.messages.length > 0) return
    const newSession = { questionId, messages: [], summary: '', completed: false }
    const newSessions = { ...currentState.dimensions[dim].sessions, [questionId]: newSession }
    const newState = updateDimension(currentState, dim, { sessions: newSessions })
    onStateChange(newState)
    await streamAI([], buildDiscoverySystemPrompt(dim, q.text), newState, questionId)
  }

  function cleanContent(content: string): string {
    return content
      .replace(/\s*\[READY\]\s*$/, '')
      .replace(/\s*\[REFINEMENT_DONE\]\s*$/, '')
      .replace(/\s*\[SYNTHESIS_DONE:.*?\]\s*$/, '')
      .trim()
  }

  const topicLabel = isSynthesis
    ? '合成 · 找到真正想做的事'
    : isRefinement
    ? `${DIMENSION_LABELS[dim]} · 提炼中`
    : activeQId
    ? `${DIMENSION_LABELS[dim]} · ${getQuestionById(activeQId)?.angle ?? ''}`
    : `${DIMENSION_LABELS[dim]}`

  const showWelcome = firstVisit && !isRefinement && !isSynthesis && currentMessages.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* 话题栏 */}
      <div className="px-5 py-2.5 border-b border-[#f0f0f0] text-[11px] text-[#999] bg-white shrink-0">
        {topicLabel}
      </div>

      {/* 消息区 */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-white">
        {showWelcome && (
          <div className="flex justify-start">
            <div className="max-w-[78%] bg-[#f9f9f9] rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed text-[#111] whitespace-pre-wrap">
              {WELCOME_MESSAGE}
            </div>
          </div>
        )}

        {currentMessages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-black text-white rounded-br-sm'
                  : 'bg-[#f9f9f9] text-[#111] rounded-bl-sm'
              }`}
            >
              {cleanContent(msg.content)}
            </div>
          </div>
        ))}

        {streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-[78%] bg-[#f9f9f9] text-[#111] rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap">
              {cleanContent(streamingContent)}
            </div>
          </div>
        )}

        {loading && !streamingContent && (
          <div className="flex justify-start">
            <div className="bg-[#f9f9f9] rounded-2xl rounded-bl-sm px-4 py-3">
              <span className="text-[#ccc] text-sm">···</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* READY 提示条 */}
      {showReady && (
        <div className="mx-6 mb-2 flex items-center justify-between bg-[#f7f7f7] border border-[#eee] rounded-xl px-4 py-2.5 shrink-0">
          <span className="text-[12px] text-[#999]">这个话题聊得差不多了</span>
          <div className="flex gap-2">
            <button
              onClick={() => setReadyDismissed(true)}
              className="text-[11px] px-3 py-1.5 border border-[#e0e0e0] text-[#888] rounded-lg hover:border-[#ccc] transition-colors"
            >
              继续深聊
            </button>
            <button
              onClick={handleNextQuestion}
              disabled={loading}
              className="text-[11px] px-3 py-1.5 bg-black text-white rounded-lg hover:bg-[#222] transition-colors disabled:opacity-40"
            >
              下一个话题 →
            </button>
          </div>
        </div>
      )}

      {/* 输入区 */}
      <div className="px-5 py-3 border-t border-[#f0f0f0] bg-white shrink-0">
        <div className="flex gap-3 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
            }}
            placeholder={loading ? '等待回复中…' : '输入你的回答（Enter 发送，Shift+Enter 换行）'}
            disabled={loading}
            rows={1}
            className="flex-1 bg-[#f7f7f7] border border-[#eee] rounded-xl px-4 py-2.5 text-[13px] text-[#111] resize-none focus:outline-none focus:border-[#ccc] placeholder-[#ccc] max-h-36 overflow-y-auto disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="px-4 py-2.5 bg-black text-white rounded-xl text-[13px] font-medium hover:bg-[#222] transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
          >
            发送
          </button>
        </div>
      </div>
    </div>
  )
}
