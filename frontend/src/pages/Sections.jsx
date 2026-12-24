import { useState } from 'react'
import { Link } from 'react-router-dom'
const features = [
  ['Resume RAG', 'Upload your resume and get questions about your own projects.'],
  ['Voice interview', 'Hear each question and answer by speaking.'],
  ['Camera practice', 'See yourself while you answer. Nothing is recorded.'],
  ['Smart scoring', 'A score, feedback and a better answer for every question.'],
  ['Progress chart', 'Watch your scores change over your interviews.'],
  ['Report download', 'Save your score report as a PDF.'],
]
const steps = [
  ['Set up', 'Pick your role, difficulty and 3, 5, 7 or 10 questions.'],
  ['Answer', 'Type or speak. Follow-ups use your earlier answers.'],
  ['Review', 'Read or hear your feedback.'],
  ['Improve', 'Practise again and compare scores on your dashboard.'],
]
const faqs = [
  ['Is it free?', 'Yes, it is a practice project. Your Gemini key has its own usage limits.'],
  ['Which languages work?', 'English, Tamil and Hindi. Voices depend on your computer.'],
  ['What is sent to the AI?', 'Your setup details, resume text and answers go to Google Gemini.'],
]
export default function Sections() {
  const [feature, setFeature] = useState(0)
  const [step, setStep] = useState(0)
  return <>
    <section id="features" className="info wrap"><h2>Features</h2>
      <div className="grid gap-3 sm:grid-cols-3">{features.map(([name], i) => <button key={name} aria-pressed={i === feature} onClick={() => setFeature(i)} className={`rounded-2xl border p-5 text-left font-semibold transition hover:-translate-y-1 hover:border-brand ${i === feature ? 'bg-brand text-white' : 'border-indigo-100'}`}>{name}</button>)}</div>
      <p aria-live="polite" className="mt-4 rounded-2xl bg-indigo-50 p-5">{features[feature][1]}</p>
    </section>
    <section id="how" className="info wrap"><h2>How It Works</h2>
      <div className="flex gap-2">{steps.map(([name], i) => <button key={name} aria-pressed={i === step} onClick={() => setStep(i)} className="flex-1 text-left font-semibold">
        <span className={`mb-2 block h-2 rounded-full transition-colors ${i <= step ? 'bg-brand' : 'bg-indigo-100'}`} />{i + 1}. {name}</button>)}</div>
      <p aria-live="polite" className="my-4">{steps[step][1]}</p>
      <button className="btn-alt" onClick={() => setStep((step + 1) % steps.length)}>Next step</button>
    </section>
    <section id="pricing" className="info wrap"><h2>Pricing</h2>
      <div className="rounded-3xl p-8 text-white" style={{ background: '#1f1540' }}><p className="mb-4 text-4xl font-bold">₹0 to practise</p><Link className="btn" to="/setup">Start Free Interview</Link></div>
      {faqs.map(([q, a]) => <details key={q} className="mt-3 rounded-xl border border-indigo-100 p-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2">{a}</p></details>)}
    </section>
  </>
}
