import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
export default function History() {
  const [list, setList] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/interviews/history', {}).then(setList).catch(e => setError(e.status === 401 ? 'Please log in again.' : e.message)) }, [])
  return <main className="wrap max-w-2xl py-10">
    <h1 className="h2">Past interviews</h1>
    {error && <p role="alert" className="text-red-600">{error}</p>}
    {!list && !error && <p>Loading…</p>}
    {list?.length === 0 && <p>No interviews yet. <Link className="underline" to="/setup">Start one</Link></p>}
    {list?.map(x => <div key={x.id} className="mb-3 flex items-center justify-between rounded-lg border p-4">
      <span>#{x.id} · {x.role} · {x.type}</span>
      {x.finished ? <Link className="btn-alt" to={`/report/${x.id}`}>{x.score === null ? 'Get score' : `${x.score}/100`}</Link> : <span>Not finished</span>}
    </div>)}
  </main>
}
