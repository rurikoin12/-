import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { prompt, settings } = await req.json() as {
    prompt: string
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
      stream: false,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 200,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    return NextResponse.json({ error }, { status: response.status })
  }

  const data = await response.json()
  const summary = data.choices?.[0]?.message?.content ?? ''
  return NextResponse.json({ summary })
}
