import { useEffect, useRef, useState } from 'react'
const codes = { English: 'en-IN', Tamil: 'ta-IN', Hindi: 'hi-IN' }
export default function VoiceCamera({ question, language, busy, onText }) {
  const lang = codes[language] || 'en-IN'
  const video = useRef(null)
  const rec = useRef(null)
  const [on, setOn] = useState(false)
  const [listening, setListening] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!on) return
    let stream, closed = false
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(s => {
        if (closed) return s.getTracks().forEach(t => t.stop())
        stream = s
        video.current.srcObject = s
      })
      .catch(() => { setNote('Camera blocked or not found. Allow it in the browser and try again.'); setOn(false) })
    return () => { closed = true; stream?.getTracks().forEach(t => t.stop()) }
  }, [on])

  const speak = () => {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(question)
    u.lang = lang
    speechSynthesis.speak(u)
  }
  useEffect(() => { speak(); return () => { speechSynthesis.cancel(); rec.current?.abort() } }, [question])
  useEffect(() => { if (busy) rec.current?.abort() }, [busy])

  const mic = () => {
    if (listening) return rec.current.stop()
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!Recognition) return setNote('Voice typing needs Chrome or Edge.')
    speechSynthesis.cancel()
    const r = new Recognition()
    r.lang = lang
    r.continuous = true
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) onText(e.results[i][0].transcript.trim())
    }
    r.onerror = e => setNote(`Microphone problem: ${e.error}`)
    r.onend = () => setListening(false)
    rec.current = r
    setNote('')
    r.start()
    setListening(true)
  }

  return <div className="mb-4">
    {on && <video ref={video} autoPlay muted playsInline className="mb-3 w-full max-w-sm -scale-x-100 rounded-lg" />}
    <div className="flex flex-wrap gap-3">
      <button type="button" className="btn-alt" onClick={() => setOn(!on)}>{on ? 'Camera off' : 'Camera on'}</button>
      <button type="button" className="btn-alt" onClick={speak}>Hear question</button>
      <button type="button" className="btn-alt" disabled={busy} onClick={mic}>{listening ? 'Stop speaking' : 'Speak answer'}</button>
    </div>
    {note && <p role="alert" className="mt-2 text-red-600">{note}</p>}
  </div>
}
