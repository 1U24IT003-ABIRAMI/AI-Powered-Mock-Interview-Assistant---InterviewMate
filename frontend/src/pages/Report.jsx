import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../services/api'
export default function Report() {
  const { id } = useParams()
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const [tries, setTries] = useState(0)
  const [playing, setPlaying] = useState('')
  useEffect(() => () => speechSynthesis.cancel(), [])
  const say = (key, parts) => {
    speechSynthesis.cancel()
    if (playing === key) return setPlaying('')
    const lang = { Tamil: 'ta-IN', Hindi: 'hi-IN' }[report.language] || 'en-IN'
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text)
      u.lang = lang
      if (i === parts.length - 1) u.onend = () => setPlaying('')
      speechSynthesis.speak(u)
    })
    setPlaying(key)
  }
  useEffect(() => {
    let live = true
    setError('')
    api(`/interviews/${id}/report`, {})
      .then(r => live && setReport(r))
      .catch(e => live && setError(e.message))
    return () => { live = false }
  }, [id, tries])
  if (error) return <main className="wrap py-20 text-center"><p role="alert" className="mb-4 text-red-600">{error}</p><button className="btn" onClick={() => setTries(tries + 1)}>Try again</button></main>
  if (!report) return <main className="wrap py-20 text-center"><p>Scoring your answers…</p></main>
  return <main className="wrap max-w-2xl py-10">
    <h1 className="h2">Your score: {report.overall}/100</h1>
    <p className="mb-4">{report.summary}</p>
    <button type="button" className="btn mb-6" onClick={() => say('all', [`Your score is ${report.overall} out of 100.`, report.summary, 'Strengths.', ...report.strengths, 'To improve.', ...report.improvements])}>{playing === 'all' ? 'Stop voice' : 'Hear my feedback'}</button>
    {[['Strengths', report.strengths], ['To improve', report.improvements]].map(([title, list]) => <section key={title} className="mb-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="list-disc pl-5">{list.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </section>)}
    {report.items.map((x, i) => <details key={i} className="mb-3 rounded-lg border p-4">
      <summary className="cursor-pointer font-semibold">Q{i + 1} ({x.score}/10): {x.question}</summary>
      <p className="mt-3 whitespace-pre-wrap"><b>Your answer:</b> {x.answer}</p>
      <p className="mt-3"><b>Feedback:</b> {x.feedback}</p>
      <button type="button" className="btn-alt mt-2" onClick={() => say(i, [x.feedback, x.better_answer])}>{playing === i ? 'Stop voice' : 'Hear this feedback'}</button>
      <p className="mt-3 whitespace-pre-wrap"><b>Better answer:</b> {x.better_answer}</p>
    </details>)}
    <button type="button" className="btn-alt mr-3" onClick={() => { document.querySelectorAll('details').forEach(d => { d.open = true }); window.print() }}>Download PDF</button>
    <Link className="btn" to="/history">Go to history</Link>
  </main>
}
