import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import VoiceCamera from './VoiceCamera'
import { api } from '../services/api'
export default function Room() {
  const { state } = useLocation()
  const [q, setQ] = useState(state)
  const [answer, setAnswer] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (!q) return <Navigate to="/setup" replace />
  if (q.done) return <main className="wrap py-20 text-center"><h1 className="h2">Interview complete</h1><p className="mb-6">Your answers are saved.</p><Link className="btn" to={`/report/${q.id}`}>See my score</Link></main>
  const send = async () => {
    setBusy(true); setError('')
    try { setQ(await api(`/interviews/${q.id}/answer`, { number: q.number, answer })); setAnswer('') }
    catch (e) { setError(e.message) }
    setBusy(false)
  }
  return <main className="wrap max-w-2xl py-10">
    <p>Question {q.number} of {q.total}</p>
    <progress className="w-full accent-brand" value={q.number} max={q.total} />
    <h1 className="my-6 whitespace-pre-wrap text-2xl font-semibold">{q.question}</h1>
    <VoiceCamera question={q.question} language={state.language} busy={busy} onText={t => setAnswer(a => `${a} ${t}`.trim().slice(0, 5000))} />
    <textarea className="field" rows="7" maxLength="5000" aria-label="Your answer" value={answer} onChange={e => setAnswer(e.target.value)} />
    {error && <p role="alert" className="text-red-600">{error}</p>}
    <div className="mt-4 flex gap-3">
      <button className="btn" disabled={busy || !answer.trim()} onClick={send}>{busy ? 'Please wait…' : q.number === q.total ? 'Finish' : 'Next question'}</button>
      <Link className="btn-alt" to="/history">End interview</Link>
    </div>
  </main>
}
