import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import Charts from './Charts'

export default function Dashboard() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  const name = localStorage.getItem('name') || 'Friend'

  useEffect(() => {
    api('/interviews/history', {})
      .then(setList)
      .catch(e => setError(e.status === 401 ? 'Please log in again.' : e.message))
  }, [])

  return <main className="mx-auto w-full max-w-5xl px-4 py-8">
    <div className="rounded-3xl p-8 text-white shadow-xl" style={{ background: 'linear-gradient(135deg,#6A5AE0,#F857A6,#FF9966)' }}>
      <h1 className="text-3xl font-bold">👋 Welcome, {name}!</h1>
      <p className="mt-2">🚀 Every practice takes you closer to your dream job.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link className="rounded-full bg-white px-5 py-2 font-bold text-black" to="/setup">🎤 Start interview</Link>
        <Link className="rounded-full bg-white/25 px-5 py-2 font-bold" to="/history">📚 Past interviews</Link>
      </div>
    </div>
    {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
    {!list && !error && <p className="mt-4">⏳ Loading…</p>}
    {list && <Charts list={list} />}
  </main>
}