import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useState } from 'react'
const labels = { role:'Role', level:'Experience', type:'Interview type', difficulty:'Difficulty', questions:'How many questions', language:'Language' }
const selects = { role:['Python Developer','Java Developer','Data Scientist','Machine Learning Engineer','AI Engineer','Frontend Developer','Backend Developer','Data Analyst','HR and General'], level:['Fresher','1–3 years','3+ years'], type:['HR','Technical','Coding','Behavioral','Mixed'], difficulty:['Easy','Medium','Hard'], questions:['3','5','7','10'], language:['English','Tamil','Hindi'] }
export default function Setup() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const go = useNavigate()
  const [jd, setJd] = useState('')
  const [pick, setPick] = useState(() => Object.fromEntries(Object.entries(selects).map(([k, o]) => [k, o[0]])))
  const [note, setNote] = useState('')
  const upload = kind => e => {
    const file = e.target.files[0]
    if (!file) return
    if (!localStorage.getItem('token')) return go('/login')
    if (file.size > 2_000_000) return setError('Choose a PDF under 2 MB.')
    const reader = new FileReader()
    reader.onload = async () => {
      setBusy(true); setError(''); setNote('Reading your PDF…')
      try {
        const data = await api(`/profile/${kind}`, { file: reader.result.split(',')[1] })
        if (kind === 'jd') setJd(data.text)
        setNote(kind === 'jd' ? 'Job description added below.' : 'Resume saved. Questions will use it.')
      } catch (err) { setNote(''); setError(err.status === 401 ? 'Please log in again.' : err.message) }
      setBusy(false)
    }
    reader.readAsDataURL(file)
  }
  const submit = async e => { e.preventDefault()
    if (!localStorage.getItem('token')) return go('/login')
    setBusy(true); setError(''); setNote('Creating your question…')
    try {
      const data = Object.fromEntries(new FormData(e.target))
      const first = await api('/interviews', data)
      go('/room', { state: { ...first, language: data.language } })
    } catch (err) { setNote(''); setError(err.status === 401 ? 'Please log in again.' : err.message); setBusy(false) }
  }
  return <main className="wrap max-w-2xl py-10"><h1 className="h2">Set up your interview</h1>
    <form onSubmit={submit} className="grid gap-4 font-semibold sm:grid-cols-2">
      <label>Candidate name<input className="field" name="name" required /></label>
      <label>Company (optional)<input className="field" name="company" /></label>
      {Object.entries(selects).map(([k, o]) => <fieldset key={k} className="sm:col-span-2">
        <legend className="mb-2">{labels[k]}</legend>
        <div className="flex flex-wrap gap-2">{o.map(x => <label key={x} className="cursor-pointer">
          <input className="peer sr-only" type="radio" name={k} value={x} checked={pick[k] === x} onChange={() => setPick({ ...pick, [k]: x })} />
          <span className="block rounded-full border border-indigo-200 px-4 py-2 font-normal transition hover:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2">{x}</span>
        </label>)}</div>
      </fieldset>)}
      <label>Resume PDF (optional)<input className="field" type="file" accept="application/pdf" onChange={upload('resume')} /></label>
      <label>Job description PDF (optional)<input className="field" type="file" accept="application/pdf" onChange={upload('jd')} /></label>
      {note && <p role="status" className="text-brand sm:col-span-2">{note}</p>}
      <label className="sm:col-span-2">Job description (optional)<textarea className="field" name="jd" rows="4" maxLength="5000" value={jd} onChange={e => setJd(e.target.value)} /></label>
      <p aria-live="polite" className="rounded-xl bg-indigo-50 p-4 font-normal normal-case sm:col-span-2">{pick.questions} {pick.difficulty} {pick.type} questions for {pick.role}, in {pick.language}. About {pick.questions * 2} minutes.</p>
      <button className="btn sm:col-span-2" disabled={busy}>{busy ? 'Please wait…' : 'Start interview'}</button>
    </form>
    {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
  </main>
}
