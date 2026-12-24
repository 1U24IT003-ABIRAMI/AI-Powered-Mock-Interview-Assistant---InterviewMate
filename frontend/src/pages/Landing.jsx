import { useState } from 'react'
import { Link } from 'react-router-dom'
import './landing.css'
import Sections from './Sections'
const samples = [
  ['Behavioral', 'Tell me about a time you fixed a problem under pressure.', 'Use STAR: situation, task, action, result.'],
  ['HR', 'Why should we hire you?', 'Match two of your strengths to the job, with an example of each.'],
  ['Technical', 'What is the difference between a list and a tuple?', 'Say which one can change, then give a use for each.'],
]
export default function Landing() {
  const [n, setN] = useState(0)
  const [tip, setTip] = useState(false)
  const [type, question, hint] = samples[n]
  return <main>
    <section className="hero wrap">
      <div>
        <h1>Your Personal AI Interview Coach.</h1>
        <p>Practice real interviews with AI, receive instant feedback, and build confidence before your next opportunity.</p>
        <Link className="btn" to="/setup">Start Free Interview</Link>
        <a className="btn-alt ml-3" href="#features">Explore Features</a>
      </div>
      <div className="card">
        <div className="bars" aria-hidden="true">{[24, 50, 86, 70, 40].map((h, i) => <i key={i} style={{ height: h, animationDelay: `${i * 120}ms` }} />)}</div>
        <small>Sample {type} question</small>
        <h2>{question}</h2>
        {tip && <p>{hint}</p>}
        <button className="btn" onClick={() => setTip(!tip)}>{tip ? 'Hide answer tip' : 'Show answer tip'}</button>
        <button className="next" onClick={() => { setN((n + 1) % samples.length); setTip(false) }}>Next sample</button>
      </div>
    </section>
    <Sections />
  </main>
}
