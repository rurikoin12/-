'use client'

import { useState } from 'react'
import { Settings as SettingsType } from '@/types'

const MODELS = ['deepseek-v4-flash', 'deepseek-v4-pro']
const BASE_URL = 'https://api.deepseek.com'

type TestStatus = 'idle' | 'testing' | 'ok' | 'fail'

interface Props {
  settings: SettingsType
  onSave: (settings: SettingsType) => void
}

export default function Settings({ settings, onSave }: Props) {
  const [apiKey, setApiKey] = useState(settings.apiKey)
  const [model, setModel] = useState(settings.model || MODELS[0])
  const [showKey, setShowKey] = useState(false)
  const [modelOpen, setModelOpen] = useState(false)
  const [testStatus, setTestStatus] = useState<TestStatus>('idle')

  // 变更后立即保存
  function saveModel(m: string) {
    setModel(m)
    onSave({ baseUrl: BASE_URL, apiKey, model: m })
    setModelOpen(false)
  }

  function saveKey(key: string) {
    setApiKey(key)
    onSave({ baseUrl: BASE_URL, apiKey: key, model })
    setTestStatus('idle')
  }

  async function testConnection() {
    if (!apiKey.trim()) return
    setTestStatus('testing')
    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: '回复"ok"',
          settings: { baseUrl: BASE_URL, apiKey, model },
        }),
      })
      setTestStatus(res.ok ? 'ok' : 'fail')
    } catch {
      setTestStatus('fail')
    }
  }

  const statusLabel: Record<TestStatus, string> = {
    idle: '',
    testing: '连接中…',
    ok: '✓ 已连接',
    fail: '✗ 失败',
  }
  const statusColor: Record<TestStatus, string> = {
    idle: '',
    testing: 'text-zinc-400',
    ok: 'text-emerald-400',
    fail: 'text-red-400',
  }

  return (
    <div className="flex items-center gap-2">
      {/* 模型选择 */}
      <div className="relative">
        <button
          onClick={() => setModelOpen((o) => !o)}
          className="flex items-center gap-1.5 text-sm text-zinc-300 hover:text-white bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 transition-colors"
        >
          <span>DeepSeek</span>
          <span className="text-zinc-500">▾</span>
          <span className="text-zinc-400">{model}</span>
        </button>
        {modelOpen && (
          <div className="absolute right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden z-50 w-48">
            {MODELS.map((m) => (
              <button
                key={m}
                onClick={() => saveModel(m)}
                className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                  m === model
                    ? 'text-white bg-zinc-700'
                    : 'text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                {m === model && <span className="mr-1.5">✓</span>}
                {m}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* API Key 输入 */}
      <div className="flex items-center bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 gap-2">
        <input
          type={showKey ? 'text' : 'password'}
          value={apiKey}
          onChange={(e) => saveKey(e.target.value)}
          placeholder="填入 API Key"
          className="bg-transparent text-sm text-white placeholder-zinc-600 focus:outline-none w-36"
        />
        <button
          onClick={() => setShowKey((s) => !s)}
          className="text-zinc-500 hover:text-zinc-300 text-xs transition-colors"
        >
          {showKey ? '隐藏' : '显示'}
        </button>
      </div>

      {/* 测试连接 */}
      {testStatus !== 'idle' && (
        <span className={`text-xs ${statusColor[testStatus]}`}>
          {statusLabel[testStatus]}
        </span>
      )}
      <button
        onClick={testConnection}
        disabled={!apiKey.trim() || testStatus === 'testing'}
        className="text-sm px-3 py-1.5 border border-zinc-700 text-zinc-300 rounded-lg hover:border-zinc-500 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        测试连接
      </button>

      {/* 点击外部关闭模型下拉 */}
      {modelOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setModelOpen(false)} />
      )}
    </div>
  )
}
