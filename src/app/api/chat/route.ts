import { NextRequest } from 'next/server'
import { Message } from '@/types'

export async function POST(req: NextRequest) {
  const { messages, systemPrompt, settings } = await req.json() as {
    messages: Message[]
    systemPrompt: string
    settings: { baseUrl: string; apiKey: string; model: string }
  }

  const response = await fetch(`${settings.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.apiKey}`,
    },
    body: JSON.stringify({
      model: settings.model,
      stream: true,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    return new Response(error, { status: response.status })
  }

  return new Response(response.body, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
