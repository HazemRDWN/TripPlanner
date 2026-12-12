const syncUrl = '/api/sync'

export const sendMutation = async (mutation) => {
  if (!navigator.onLine) return { status: 'offline' }

  try {
    const response = await fetch(syncUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mutation),
    })
    if (response.ok) return { status: 'ok' }
    if (response.status === 409) {
      const body = await response.json()
      return { status: 'conflict', serverActivity: body.serverActivity }
    }
    return { status: 'error' }
  } catch {
    return { status: 'offline' }
  }
}
