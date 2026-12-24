export async function api(path, body) {
  const token = localStorage.getItem('token')
  const res = await fetch(`/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: JSON.stringify(body || {}),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(typeof data.detail === 'string' ? data.detail : 'Request failed. Check your details and that the backend is running.'), { status: res.status })
  if (body?.email && body?.password) {
    const key = `name-${body.email}`
    const name = data.user?.name || data.name || body.name || localStorage.getItem(key) || body.email.split('@')[0]
    localStorage.setItem(key, name)
    localStorage.setItem('name', name)
  }
  return data
}