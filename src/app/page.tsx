'use client'

import { useEffect, useRef, useState } from 'react'
import { AppState, Dimension } from '@/types'
import { loadState, saveState, updateDimension } from '@/lib/storage'
import ChatArea from '@/components/ChatArea'
import Sidebar from '@/components/Sidebar'
import Settings from '@/components/Settings'
import { getCoreQuestions } from '@/lib/questions'

export default function Home() {
  const [state, setState] = useState<AppState | null>(null)
  const importRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setState(loadState())
  }, [])

  function handleStateChange(newState: AppState) {
    setState(newState)
    saveState(newState)
  }

  function handleSelectQuestion(dimension: Dimension, questionId: string) {
    if (!state) return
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
    handleStateChange({ ...state, activeDimension: dimension })
  }

  function handleStartRefinement(dimension: Dimension) {
    if (!state) return

    const dimState = state.dimensions[dimension]
    const summaries = getCoreQuestions(dimension)
      .map((q) => dimState.sessions[q.id]?.summary)
      .filter(Boolean) as string[]

    if (summaries.length === 0) {
      alert('还没有足够的对话记录，请先聊几个话题再提炼')
      return
    }

    const newDimState = { ...dimState, phase: 'refinement' as const, activeQuestionId: null }
    handleStateChange(updateDimension(state, dimension, newDimState))
  }

  function handleExport() {
    if (!state) return
    const json = JSON.stringify(state, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `自我认知-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const imported = JSON.parse(ev.target?.result as string) as AppState
        handleStateChange(imported)
      } catch {
        alert('文件格式不对，请上传之前导出的 JSON 文件')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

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
        <div className="flex items-center gap-2">
          {allDone && state.phase !== 'synthesis' && state.phase !== 'done' && (
            <button
              onClick={handleStartSynthesis}
              className="text-[12px] px-3 py-1.5 bg-[#7c3aed] text-white rounded-lg hover:bg-[#6d28d9] transition-colors"
            >
              开始合成 ✦
            </button>
          )}
          {/* 导出 */}
          <button
            onClick={handleExport}
            className="text-[11px] px-2.5 py-1.5 border border-[#e0e0e0] text-[#888] rounded-lg hover:border-[#ccc] hover:text-[#555] transition-colors"
            title="导出进度为 JSON 文件"
          >
            导出
          </button>
          {/* 导入 */}
          <button
            onClick={() => importRef.current?.click()}
            className="text-[11px] px-2.5 py-1.5 border border-[#e0e0e0] text-[#888] rounded-lg hover:border-[#ccc] hover:text-[#555] transition-colors"
            title="从 JSON 文件恢复进度"
          >
            导入
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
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

      {/* 主体 */}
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
