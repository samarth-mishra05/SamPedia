
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

export async function streamChat({
  message,
  sessionId,
  onToken,
  onSession,
  signal,
}) {
  const response = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      session_id: sessionId,
    }),
    signal,
  })

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Too many requests. Please wait a minute.')
    }

    throw new Error(`Request failed with status ${response.status}`)
  }

  if (!response.body) {
    throw new Error('Streaming is not supported by this response.')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()

    if (done) break

    buffer += decoder.decode(value, { stream: true })

    const events = buffer.split('\n\n')
    buffer = events.pop()

    for (const event of events) {
      if (!event.startsWith('data: ')) continue

      const payload = JSON.parse(event.slice(6))

      if (payload.session_id) {
        onSession?.(payload.session_id)
      }

      if (payload.token) {
        onToken?.(payload.token)
      }

      if (payload.error) {
        throw new Error(payload.error)
      }

      if (payload.done) {
        return
      }
    }
  }

  buffer += decoder.decode()

  if (buffer.trim()) {
    const event = buffer.trim()

    if (event.startsWith('data: ')) {
      const payload = JSON.parse(event.slice(6))

      if (payload.session_id) onSession?.(payload.session_id)
      if (payload.token) onToken?.(payload.token)
      if (payload.error) throw new Error(payload.error)
    }
  }
}
