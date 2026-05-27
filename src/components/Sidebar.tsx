'use client'

import { useState } from 'react'
import { AppState, Dimension, Message } from '@/types'
import { getCoreQuestions, getQuestionById, DIMENSION_LABELS } from '@/lib/questions'

interface Props {
  state: AppState
  onSelectQuestion: (dimension: Dimension, questionId: string) => void
  onStartRefinement: (dimension: Dimension) => void
  onToggleDimension: (dimension: Dimension) => void
}

const DIMENSIONS: Dimension[] = ['values', 'talents', 'passion']
const DIM_ICONS = { values: '①', talents: '②', passion: '③' }

// 从对话记录里提取 AI 提出的问题列表（含状态）
function extractQuestions(messages: Message[]): { text: string; answered: boolean }[] {
  const result: { text: string; answered: boolean }[] = []
  for (let i = 0; i < messages.length; i++) {
    if (messages[i].role === 'assistant') {
      const raw = messages[i].content
        .replace(/\s*\[READY\]\s*$/, '')
        .trim()
      // 取最后一个问句（AI 消息里通常末尾是追问）
      const sentences = raw.split(/(?<=[？?])\s*/)
      const question = sentences[sentences.length - 1]?.trim() || raw
      const answered = i + 1 < messages.length && messages[i + 1].role === 'user'
      result.push({ text: question, answered })
    }
  }
  return result
}

function truncate(text: string, max = 52): string {
  return text.length > max ? text.slice(0, max) + '…' : text
}

export default function Sidebar({ state, onSelectQuestion, onStartRefinement, onToggleDimension }: Props) {
  // 记录哪些话题展开了问题列表（独立于"当前话题"）
  const [expandedQIds, setExpandedQIds] = useState<Set<string>>(new Set())

  function toggleExpand(qId: string) {
    setExpandedQIds((prev) => {
      const next = new Set(prev)
      next.has(qId) ? next.delete(qId) : next.add(qId)
      return next
    })
  }

  return (
    <aside className="w-[260px] shrink-0 bg-[#fafafa] border-r border-[#f0f0f0] flex flex-col overflow-y-auto">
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
              {!isExpanded && <span className="text-[#ddd] text-[10px]">▸</span>}
              {isDone && !isActive && <span className="text-[10px] text-[#22c55e]">✓</span>}
            </button>

            {/* 话题列表 */}
            {isExpanded && (
              <div className="pb-2">
                {coreQs.map((q) => {
                  const session = dimState.sessions[q.id]
                  const isCompleted = session?.completed ?? false
                  const isCurrent = q.id === activeQId && isActive
                  const isLocked = !isCompleted && !isCurrent && !isActive
                  const hasMessages = (session?.messages.length ?? 0) > 0
                  const isDetailExpanded = expandedQIds.has(q.id) || isCurrent
                  const followUpQs = hasMessages ? extractQuestions(session!.messages) : []

                  return (
                    <div key={q.id}>
                      {/* 话题行 */}
                      <div
                        className="flex items-start gap-1.5 px-3 py-[5px] transition-colors"
                        style={
                          isCurrent
                            ? { background: '#f0ebff', borderLeft: '2px solid #7c3aed', paddingLeft: '10px' }
                            : {}
                        }
                      >
                        {/* 状态图标 */}
                        <span className="mt-[2px] text-[9px] w-3 shrink-0">
                          {isCompleted && !isCurrent ? (
                            <span className="text-[#22c55e]">✓</span>
                          ) : isCurrent ? (
                            <span className="text-[#7c3aed]">▶</span>
                          ) : isLocked ? (
                            <span className="text-[#e0e0e0]">○</span>
                          ) : (
                            <span className="text-[#ccc]">○</span>
                          )}
                        </span>

                        {/* 话题文字：点击选择话题 */}
                        <button
                          disabled={isLocked}
                          onClick={() => !isLocked && onSelectQuestion(dim, q.id)}
                          className="flex-1 text-left text-[10px] leading-snug"
                          style={{
                            color: isCurrent ? '#000' : isCompleted ? '#999' : isLocked ? '#ddd' : '#666',
                            fontWeight: isCurrent ? 500 : 400,
                            cursor: isLocked ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {q.angle}
                        </button>

                        {/* 展开/折叠按钮（有内容时才显示） */}
                        {hasMessages && (
                          <button
                            onClick={() => toggleExpand(q.id)}
                            className="text-[9px] text-[#ccc] hover:text-[#999] transition-colors mt-[2px] shrink-0"
                          >
                            {isDetailExpanded ? '▾' : '▸'}
                          </button>
                        )}
                      </div>

                      {/* 展开：问题详情 */}
                      {isDetailExpanded && (
                        <div className="ml-6 mr-2 mb-2 border-l border-[#ebebeb] pl-2">
                          {/* 原始题目 */}
                          <div className="py-1">
                            <div className="text-[9px] text-[#bbb] mb-0.5">核心问题</div>
                            <div className="text-[10px] text-[#888] leading-snug">{truncate(q.text, 60)}</div>
                          </div>

                          {/* AI 追问 */}
                          {followUpQs.length > 0 && (
                            <div className="pt-1 space-y-1">
                              <div className="text-[9px] text-[#bbb]">对话追问</div>
                              {followUpQs.map((fq, i) => (
                                <div key={i} className="flex items-start gap-1">
                                  <span
                                    className="text-[8px] mt-[2px] shrink-0"
                                    style={{ color: fq.answered ? '#22c55e' : '#f59e0b' }}
                                  >
                                    {fq.answered ? '✓' : '●'}
                                  </span>
                                  <span
                                    className="text-[10px] leading-snug"
                                    style={{ color: fq.answered ? '#bbb' : '#555' }}
                                  >
                                    {truncate(fq.text, 50)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* 未开始提示 */}
                          {!hasMessages && !isLocked && (
                            <div className="text-[10px] text-[#ccc] py-1">还没开始聊</div>
                          )}
                        </div>
                      )}
                    </div>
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
            state.phase === 'synthesis' || state.phase === 'done' ? 'text-[#7c3aed]' : 'text-[#ddd]'
          }`}
        >
          ✦ 合成
        </div>
      </div>
    </aside>
  )
}
