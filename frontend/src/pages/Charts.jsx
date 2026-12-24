const Card = ({ title, color, note, wide, children }) => <div className={`rounded-3xl p-5 text-white shadow-lg ${wide ? 'sm:col-span-2' : ''}`} style={{ background: color }}>
  <p className="mb-3 text-lg font-bold">{title}</p>{children}<p className="mt-3 text-sm">{note}</p>
</div>

export default function Charts({ list }) {
  const scored = list.filter(x => x.score !== null).map(x => x.score).reverse()
  const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : 0
  const best = Math.max(0, ...scored)
  const done = list.filter(x => x.finished).length
  const minutes = Math.round(list.reduce((a, x) => a + (x.seconds || 0), 0) / 60)
  const change = scored.length > 1 ? scored.at(-1) - scored[0] : null
  const mood = !scored.length ? '🌱 Get your first score to begin' : avg >= 75 ? '🌟 Excellent work!' : avg >= 50 ? '👍 Good, keep improving' : '💪 Practise more, you can do it'

  return <div className="my-6 grid gap-4 sm:grid-cols-2">
    <Card wide title="🏁 Your journey" color="linear-gradient(135deg,#232859,#4B3F92)" note={done >= 5 ? '🎉 Goal completed!' : `🎯 ${5 - done} more to reach your goal`}>
      <div className="flex items-end gap-2">
        {['🌱', '🌿', '🌳', '⭐', '🏆'].map((icon, i) => <div key={i} className="flex-1 text-center">
          <div className="text-3xl" style={{ opacity: i < done ? 1 : 0.35 }}>{icon}</div>
          <div className="mt-1 rounded-t-xl" style={{ height: 25 + i * 22, background: i < done ? ['#FBB03B', '#00C2B2', '#F15A24', '#C9D420', '#5BC4D0'][i] : 'rgba(255,255,255,0.2)' }} />
          <p className="text-xs">Step {i + 1}</p>
        </div>)}
      </div>
    </Card>
    <Card title="📊 Average score" color="linear-gradient(135deg,#6A5AE0,#B066FE)" note={mood}>
      <p className="text-5xl font-bold">{avg}%</p>
    </Card>
    <Card title="🏆 Best score" color="linear-gradient(135deg,#FF5F6D,#FF9966)" note="🔥 Try to beat your own record">
      <p className="text-5xl font-bold">{best}%</p>
    </Card>
    <Card title="⏰ Practice time" color="linear-gradient(135deg,#0093E9,#4FD1C5)" note="📅 A little every day helps">
      <p className="text-5xl font-bold">{minutes} min</p>
    </Card>
    <Card title="📈 Improvement" color="linear-gradient(135deg,#11998E,#38C172)" note={change === null ? '✌️ Needs two scored interviews' : change > 0 ? '😄 You are getting better!' : change < 0 ? '🤗 Don’t worry, try again' : '😊 Same as your first score'}>
      <p className="text-5xl font-bold">{change === null ? '—' : `${change > 0 ? '+' : ''}${change}`}</p>
    </Card>
    <Card wide title="📉 Last 10 scores" color="linear-gradient(135deg,#373B44,#4286F4)" note="😎 above 74 · 🙂 50 to 74 · 🤔 below 50">
      <div className="flex h-36 items-end gap-2">
        {!scored.length && <p className="m-auto">📝 No scores yet</p>}
        {scored.slice(-10).map((s, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end text-center text-xs">
          <span>{s >= 75 ? '😎' : s >= 50 ? '🙂' : '🤔'} {s}</span>
          <div className="rounded-t" style={{ height: `${s * 0.75}%`, background: '#FFE66D' }} />
        </div>)}
      </div>
    </Card>
  </div>
}