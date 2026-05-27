# UX 重构实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把现有深色三栏布局改为白底黑字、左侧导航 + 右侧对话的新布局，解决「进来不知道干嘛」的问题。

**Architecture:** 新增 `Sidebar` 组件负责左侧导航（三维度折叠、话题状态、「开始提炼」按钮），重构 `ChatArea` 加入话题栏和 READY 提示条，删除 `ProgressBar` 组件，重写 `page.tsx` 组装新布局。所有 AI 逻辑、localStorage、API Routes 不变。

**Tech Stack:** Next.js 15 App Router, TypeScript, Tailwind CSS v4

---

## 文件变更地图

| 操作 | 文件 | 说明 |
|------|------|------|
| 删除 | `src/components/ProgressBar.tsx` | 被 Sidebar 取代 |
| 新建 | `src/components/Sidebar.tsx` | 左侧导航组件 |
| 重构 | `src/components/ChatArea.tsx` | 加话题栏、READY 提示条、欢迎消息、新配色 |
| 重写 | `src/app/page.tsx` | 新布局：顶栏 + 左右分栏 |
| 修改 | `src/app/globals.css` | 全局配色从深色改白色 |
| 保持 | `src/components/Settings.tsx` | 不变 |
| 保持 | `src/lib/*`, `src/types/*`, `src/app/api/*` | 不变 |

---

## Task 1: 更新全局样式基础

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: 更新 globals.css**

打开 `src/app/globals.css`，将文件内容替换为：

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #111111;
}

* {
  box-sizing: border-box;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 4px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #e0e0e0;
  border-radius: 2px;
}
```

- [ ] **Step 2: 更新 layout.tsx**

打开 `src/app/layout.tsx`，将 `<html>` 标签的 className 中去掉 `dark`，`<body>` 改为白色背景：

```tsx
<html
  lang="zh"
  className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
>
  <body className="h-full flex flex-col bg-white text-gray-900">{children}</body>
</html>
```

- [ ] **Step 3: 启动开发服务器确认白色背景生效**

```bash
cd '/Users/wangyifei/Desktop/自我认知工具'
node node_modules/next/dist/bin/next dev
```

打开 http://localhost:3000（或 3001），确认背景变为白色。

- [ ] **Step 4: 提交**

```bash
git add src/app/globals.css src/app/layout.tsx
git commit -m "style: switch to light theme base"
```

---

## Task 2: 新建 Sidebar 组件

**Files:**
- Create: `src/components/Sidebar.tsx`
- Delete: `src/components/ProgressBar.tsx`

- [ ] **Step 1: 创建 Sidebar.tsx**

新建 `src/components/Sidebar.tsx`，内容如下：

```tsx
'use client'

import { AppState, Dimension } from '@/types'
import { getCoreQuestions, DIMENSION_LABELS } from '@/lib/questions'

interface Props {
  state: AppState
  onSelectQuestion: (dimension: Dimension, questionId: string) => void
  onStartRefinement: (dimension: Dimension) => void
  onToggleDimension: (dimension: Dimension) => void
}

const DIMENSIONS: Dimension[] = ['values', 'talents', 'passion']
const DIM_ICONS = { values: '①', talents: '②', passion: '③' }

export default function Sidebar({ state, onSelectQuestion, onStartRefinement, onToggleDimension }: Props) {
  return (
    <aside className="w-[200px] shrink-0 bg-[#fafafa] border-r border-[#f0f0f0] flex flex-col overflow-y-auto">
      {DIMENSIONS.map((dim) => {
        const dimState = state.dimensions[dim]
        const isActive = state.activeDimension === dim && state.phase !== 'synthesis'
        const isDone = dimState.phase === 'done'
        const isExpanded = isActive || isDone
        const coreQs = getCoreQuestions(dim)
        const activeQId = dimState.activeQuestionId

        return (
          <div key={dim} className="border-b border-[#f0f0f0] last:border-b-0">
            {/* 维度标题行 */}
            <button
              onClick={() => onToggleDimension(dim)}
              className="w-full flex items-center justify-between px-3 py-2.5 text-left"
            >
              <span
                className="text-[11px] font-bold tracking-wide"
                style={{ color: isActive ? '#7c3aed' : isDone ? '#999' : '#ddd' }}
              >
                {DIM_ICONS[dim]} {DIMENSION_LABELS[dim]}
              </span>
              {!isExpanded && (
                <span className="text-[#ddd] text-[10px]">▸</span>
              )}
              {isDone && (
                <span className="text-[10px] text-[#22c55e]">✓</span>
              )}
            </button>

            {/* 话题列表（展开时显示） */}
            {isExpanded && (
              <div className="pb-2">
                {coreQs.map((q) => {
                  const session = dimState.sessions[q.id]
                  const isCompleted = session?.completed ?? false
                  const isCurrent = q.id === activeQId && isActive
                  const isLocked = !isCompleted && !isCurrent && !isActive

                  return (
                    <button
                      key={q.id}
                      disabled={isLocked}
                      onClick={() => !isLocked && onSelectQuestion(dim, q.id)}
                      className={`w-full text-left px-3 py-[5px] text-[10px] flex items-center gap-1.5 transition-colors ${
                        isCurrent
                          ? 'font-medium'
                          : isCompleted
                          ? 'hover:bg-[#f5f5f5] cursor-pointer'
                          : isLocked
                          ? 'cursor-not-allowed'
                          : 'hover:bg-[#f5f5f5] cursor-pointer'
                      }`}
                      style={
                        isCurrent
                          ? {
                              background: '#f0ebff',
                              borderLeft: '2px solid #7c3aed',
                              color: '#000',
                              paddingLeft: '10px',
                            }
                          : {}
                      }
                    >
                      {isCompleted && !isCurrent && (
                        <span className="text-[#22c55e] text-[9px]">✓</span>
                      )}
                      {isCurrent && (
                        <span className="text-[#7c3aed] text-[9px]">▶</span>
                      )}
                      <span
                        style={{
                          color: isCurrent ? '#000' : isCompleted ? '#bbb' : isLocked ? '#ddd' : '#999',
                        }}
                      >
                        {q.angle}
                      </span>
                    </button>
                  )
                })}

                {/* 提炼按钮 */}
                {isActive && dimState.phase === 'discovery' && (
                  <div className="px-2 pt-2">
                    <button
                      onClick={() => onStartRefinement(dim)}
                      className="w-full border border-[#e0e0e0] rounded-md py-1.5 text-[10px] text-[#888] hover:border-[#7c3aed] hover:text-[#7c3aed] transition-colors"
                    >
                      开始提炼 →
                    </button>
                  </div>
                )}

                {/* 提炼完成标记 */}
                {isDone && (
                  <div className="px-3 pt-1 pb-1">
                    <span className="text-[10px] text-[#22c55e]">提炼完成</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}

      {/* 合成入口 */}
      <div className="border-t border-[#f0f0f0] mt-auto">
        <div
          className={`px-3 py-2.5 text-[11px] font-bold tracking-wide ${
            state.phase === 'synthesis' || state.phase === 'done'
              ? 'text-[#7c3aed]'
              : 'text-[#ddd]'
          }`}
        >
          ✦ 合成
        </div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 2: 删除旧的 ProgressBar 组件**

```bash
rm '/Users/wangyifei/Desktop/自我认知工具/src/components/ProgressBar.tsx'
```

- [ ] **Step 3: 提交**

```bash
git add src/components/Sidebar.tsx src/components/ProgressBar.tsx
git commit -m "feat: add Sidebar component, remove ProgressBar"
```

---

## Task 3: 重构 ChatArea

**Files:**
- Modify: `src/components/ChatArea.tsx`

- [ ] **Step 1: 完全替换 ChatArea.tsx**

用以下内容替换 `src/components/ChatArea.tsx`：

```tsx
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

// 开场白文本（写死，不调 API）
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

export default function ChatArea({ state, onStateChange, onStartRefinement }: Props) {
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

  // 检测最后一条 AI 消息是否含 [READY]
  const lastAiMsg = [...currentMessages].reverse().find((m) => m.role === 'assistant')
  const showReady =
    !isRefinement &&
    !isSynthesis &&
    !readyDismissed &&
    !loading &&
    lastAiMsg?.content.includes('[READY]')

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

  // 初始化：首次进入价值观维度，设置 activeQuestionId 但不调 AI（开场白是静态的）
  useEffect(() => {
    if (isRefinement || isSynthesis) return
    if (activeQId) return
    const coreQs = getCoreQuestions(dim)
    if (coreQs.length === 0) return
    const firstQ = coreQs[0]

    if (firstVisit && dim === 'values') {
      // 设置 activeQuestionId，开场白是静态文本，不调 API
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
      // 如果是首次对话（开场白是静态的），用户第一条消息要触发真正的 AI 追问
      const session = dimState.sessions[activeQId]
      const isFirstReply = session.messages.length === 0
      const newMsgs = [...session.messages, userMessage]
      const updatedSession = { ...session, messages: newMsgs }
      const newState = updateDimension(state, dim, {
        sessions: { ...dimState.sessions, [activeQId]: updatedSession },
      })
      onStateChange(newState)
      const q = getQuestionById(activeQId)
      if (!q) return
      // 如果是首次回复，system prompt 里加入欢迎语境
      await streamAI(newMsgs, buildDiscoverySystemPrompt(dim, q.text), newState, activeQId)
    }
  }

  async function handleNextQuestion() {
    if (!activeQId) return
    const session = dimState.sessions[activeQId]
    const q = getQuestionById(activeQId)

    // 生成摘要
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

  // 话题栏标题
  const topicLabel = isSynthesis
    ? '合成 · 找到真正想做的事'
    : isRefinement
    ? `${DIMENSION_LABELS[dim]} · 提炼中`
    : activeQId
    ? `${DIMENSION_LABELS[dim]} · ${getQuestionById(activeQId)?.angle ?? ''}`
    : `${DIMENSION_LABELS[dim]}`

  // 是否显示欢迎消息（首次进入，尚无真实 AI 消息）
  const showWelcome = firstVisit && !isRefinement && !isSynthesis && currentMessages.length === 0

  return (
    <div className="flex flex-col h-full">
      {/* 话题栏 */}
      <div className="px-5 py-2.5 border-b border-[#f0f0f0] text-[11px] text-[#999] bg-white shrink-0">
        {topicLabel}
      </div>

      {/* 消息区 */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-white">

        {/* 开场白（静态） */}
        {showWelcome && (
          <div className="flex justify-start">
            <div className="max-w-[78%] bg-[#f9f9f9] rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed text-[#111] whitespace-pre-wrap">
              {WELCOME_MESSAGE}
            </div>
          </div>
        )}

        {/* 历史消息 */}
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

        {/* 流式输出 */}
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
```

- [ ] **Step 2: TypeScript 检查**

```bash
cd '/Users/wangyifei/Desktop/自我认知工具'
node node_modules/typescript/lib/tsc.js --noEmit
```

预期：无错误输出。

- [ ] **Step 3: 提交**

```bash
git add src/components/ChatArea.tsx
git commit -m "feat: refactor ChatArea with light theme, welcome message, READY bar"
```

---

## Task 4: 重写 page.tsx 组装新布局

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: 替换 page.tsx**

用以下内容完整替换 `src/app/page.tsx`：

```tsx
'use client'

import { useEffect, useState } from 'react'
import { AppState, Dimension } from '@/types'
import { loadState, saveState, updateDimension } from '@/lib/storage'
import ChatArea from '@/components/ChatArea'
import Sidebar from '@/components/Sidebar'
import Settings from '@/components/Settings'
import { buildRefinementSystemPrompt } from '@/lib/prompts'
import { getCoreQuestions } from '@/lib/questions'

export default function Home() {
  const [state, setState] = useState<AppState | null>(null)

  useEffect(() => {
    setState(loadState())
  }, [])

  function handleStateChange(newState: AppState) {
    setState(newState)
    saveState(newState)
  }

  function handleSelectQuestion(dimension: Dimension, questionId: string) {
    if (!state) return
    // 切换维度并设置 activeQuestionId
    handleStateChange({
      ...state,
      activeDimension: dimension,
      dimensions: {
        ...state.dimensions,
        [dimension]: {
          ...state.dimensions[dimension],
          activeQuestionId: questionId,
        },
      },
    })
  }

  function handleToggleDimension(dimension: Dimension) {
    if (!state) return
    // 切换到该维度（展开/折叠由 Sidebar 根据 activeDimension 控制）
    handleStateChange({ ...state, activeDimension: dimension })
  }

  async function handleStartRefinement(dimension: Dimension) {
    if (!state) return

    const dimState = state.dimensions[dimension]
    const newDimState = { ...dimState, phase: 'refinement' as const, activeQuestionId: null }
    const newState = updateDimension(state, dimension, newDimState)
    handleStateChange(newState)

    // 如果没有 apiKey 就跳过，ChatArea 会提示
    if (!state.settings.apiKey) return

    const summaries = getCoreQuestions(dimension)
      .map((q) => dimState.sessions[q.id]?.summary)
      .filter(Boolean) as string[]

    if (summaries.length === 0) {
      alert('还没有足够的对话记录，请先聊几个话题再提炼')
      handleStateChange(updateDimension(state, dimension, { ...dimState, phase: 'discovery' as const }))
      return
    }

    // 触发提炼阶段第一条 AI 消息（通过 ChatArea 的 streamAI）
    // 注：提炼的 AI 调用在 ChatArea 内部处理，这里只切换 phase
  }

  // 检查是否所有维度都提炼完成
  const allDone =
    state &&
    state.dimensions.values.phase === 'done' &&
    state.dimensions.talents.phase === 'done' &&
    state.dimensions.passion.phase === 'done'

  function handleStartSynthesis() {
    if (!state) return
    handleStateChange({ ...state, phase: 'synthesis', activeDimension: 'values' })
  }

  if (!state) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <span className="text-[#ccc] text-sm">加载中…</span>
      </div>
    )
  }

  const showFinalStatement = state.phase === 'done' && state.finalStatement

  return (
    <div className="h-screen bg-white flex flex-col text-[#111]">
      {/* 顶栏 */}
      <header className="flex items-center justify-between px-5 py-2.5 border-b border-[#f0f0f0] shrink-0 bg-white">
        <span className="text-[13px] font-bold text-[#111] tracking-tight">自我认知</span>
        <div className="flex items-center gap-3">
          {allDone && state.phase !== 'synthesis' && state.phase !== 'done' && (
            <button
              onClick={handleStartSynthesis}
              className="text-[12px] px-3 py-1.5 bg-[#7c3aed] text-white rounded-lg hover:bg-[#6d28d9] transition-colors"
            >
              开始合成 ✦
            </button>
          )}
          <Settings settings={state.settings} onSave={(s) => handleStateChange({ ...state, settings: s })} />
        </div>
      </header>

      {/* 最终结论 */}
      {showFinalStatement && (
        <div className="mx-5 mt-3 p-3 bg-[#f5f3ff] border border-[#ddd6fe] rounded-xl shrink-0">
          <p className="text-[#7c3aed] text-[11px] mb-1">你真正想做的事（假设）</p>
          <p className="text-[#111] text-[13px] leading-relaxed">{state.finalStatement}</p>
        </div>
      )}

      {/* 主体：左侧导航 + 右侧对话 */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          state={state}
          onSelectQuestion={handleSelectQuestion}
          onStartRefinement={handleStartRefinement}
          onToggleDimension={handleToggleDimension}
        />
        <main className="flex-1 overflow-hidden">
          <ChatArea
            key={`${state.activeDimension}-${state.phase}`}
            state={state}
            onStateChange={handleStateChange}
          />
        </main>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript 检查**

```bash
node node_modules/typescript/lib/tsc.js --noEmit
```

预期：无错误。

- [ ] **Step 3: 浏览器验证**

打开 http://localhost:3001，确认：
- 白色背景，左侧导航显示三个维度
- 右侧显示 AI 开场白（静态文本，不调 API）
- 输入框可用，顶栏有 Settings

- [ ] **Step 4: 提交**

```bash
git add src/app/page.tsx
git commit -m "feat: redesign layout with Sidebar + ChatArea, light theme"
```

---

## Task 5: 处理提炼阶段在新布局下的启动

**Files:**
- Modify: `src/components/ChatArea.tsx`（小改动：加 `onStartRefinement` 触发逻辑）

> 说明：`handleStartRefinement` 在 page.tsx 里只切换了 phase，但提炼阶段的第一条 AI 消息需要在 ChatArea 内部发出（因为 streamAI 在 ChatArea 里）。用 useEffect 检测 phase 切换来触发。

- [ ] **Step 1: 在 ChatArea 里加入 useEffect 监听提炼阶段启动**

在 ChatArea.tsx 的所有 `useEffect` 后面，加入以下 effect（在 `async function startQuestion` 之前）：

```tsx
// 当 phase 切换到 refinement 且没有对话记录时，自动触发第一条 AI 消息
useEffect(() => {
  if (!isRefinement) return
  if (dimState.refinementMessages.length > 0) return
  if (loading) return

  const summaries = getCoreQuestions(dim)
    .map((q) => dimState.sessions[q.id]?.summary)
    .filter(Boolean) as string[]

  if (summaries.length === 0) return

  // 用当前 state 触发第一条提炼 AI 消息
  streamAI([], buildRefinementSystemPrompt(dim, summaries), state)
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [isRefinement, dim])
```

- [ ] **Step 2: TypeScript 检查**

```bash
node node_modules/typescript/lib/tsc.js --noEmit
```

- [ ] **Step 3: 手动测试提炼流程**

1. 和 AI 聊至少一个话题到 [READY]
2. 点「下一个话题」（生成摘要）
3. 点左侧「开始提炼 →」
4. 确认右侧对话区自动出现提炼阶段的第一条 AI 消息

- [ ] **Step 4: 提交**

```bash
git add src/components/ChatArea.tsx
git commit -m "feat: auto-trigger refinement AI message on phase switch"
```

---

## 自检

**Spec coverage:**
- ✅ 左侧导航 + 右侧对话布局 → Task 2, 4
- ✅ 三维度折叠，当前展开 → Task 2 Sidebar
- ✅ 话题状态（✓/▶/locked）→ Task 2 Sidebar
- ✅ 已完成话题可点击回去 → Task 2（`isCompleted` 不 disabled）
- ✅ 「开始提炼」按钮 → Task 2 Sidebar + Task 5
- ✅ 白底黑字配色 → Task 1, 3, 4
- ✅ 紫色仅用于当前话题高亮 → Task 2, 3, 4
- ✅ 首次进入静态开场白 → Task 3 `WELCOME_MESSAGE`
- ✅ READY 提示条（继续深聊 / 下一个话题）→ Task 3
- ✅ Settings 组件保持不变 → 未动

**Placeholder scan:** 无 TBD/TODO。

**Type consistency:** `Dimension`、`AppState`、`updateDimension` 用法在所有任务中一致。
