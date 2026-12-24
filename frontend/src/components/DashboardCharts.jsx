import { useState } from "react";

const card = (from, to) => ({
  background: `linear-gradient(135deg, ${from}, ${to})`,
  borderRadius: 18,
  padding: 18,
  color: "#fff",
  boxShadow: "0 10px 24px rgba(30, 20, 80, 0.18)",
  minWidth: 0,
  boxSizing: "border-box",
});

const wrapper = {
  display: "grid",
  gap: 16,
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  width: "100%",
  maxWidth: 1100,
  margin: "24px auto",
  padding: "0 16px",
  boxSizing: "border-box",
};

const big = { fontSize: 36, fontWeight: 700, margin: "12px 0" };

function Ring({ value, half }) {
  const shape = half
    ? "M 15 80 A 65 65 0 0 1 145 80"
    : "M 80 15 A 65 65 0 1 1 79.99 15";

  return (
    <svg
      viewBox={half ? "0 0 160 95" : "0 0 160 160"}
      style={{ width: "100%", maxWidth: 170, display: "block", margin: "16px auto 0" }}
    >
      <path d={shape} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="16" strokeLinecap="round" />
      {value > 0 && (
        <path d={shape} fill="none" stroke="#FFE66D" strokeWidth="16" strokeLinecap="round"
              pathLength="100" strokeDasharray={`${Math.min(value, 100)} 100`} />
      )}
      <text x="80" y={half ? 78 : 91} textAnchor="middle" fill="#fff" fontSize="30" fontWeight="700">
        {Math.round(value)}%
      </text>
    </svg>
  );
}

function ProfileCard({ userId = "me", completed = 0, goal = 10 }) {
  const key = `profile-${userId}`;
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) || { name: "", degree: "" };
    } catch {
      return { name: "", degree: "" };
    }
  });

  const update = (field, value) => {
    const next = { ...profile, [field]: value };
    setProfile(next);
    localStorage.setItem(key, JSON.stringify(next));
  };

  const progress = Math.min(Math.round((completed / goal) * 100), 100);
  const input = {
    display: "block", width: "100%", background: "transparent", color: "#fff",
    border: "none", borderBottom: "1px solid rgba(255,255,255,0.5)", padding: "4px 0",
  };

  return (
    <div style={{ ...card("#F857A6", "#7B4DFF"), gridColumn: "1 / -1" }}>
      <input style={{ ...input, fontSize: 24, fontWeight: 700 }} value={profile.name}
             placeholder="Type your name" onChange={(e) => update("name", e.target.value)} />
      <input style={input} value={profile.degree}
             placeholder="Type your degree" onChange={(e) => update("degree", e.target.value)} />

      <div style={{ display: "flex", justifyContent: "space-between", margin: "16px 0 6px" }}>
        <span>Progress: {completed} of {goal} interviews</span>
        <span>{progress}%</span>
      </div>
      <div style={{ height: 12, borderRadius: 99, background: "rgba(255,255,255,0.3)" }}>
        <div style={{ width: `${progress}%`, height: "100%", borderRadius: 99, background: "#FFE66D" }} />
      </div>
    </div>
  );
}

export default function DashboardCharts({ average = 0, best = 0, minutes = 0, scores = [] }) {
  const change = scores.length > 1 ? scores[scores.length - 1] - scores[0] : null;
  const last10 = scores.slice(-10);
  const points = last10.map((s, i) => ({
    x: 20 + (i * 560) / Math.max(last10.length - 1, 1),
    y: 130 - s * 1.1,
  }));

  return (
    <div style={wrapper}>
      <ProfileCard completed={scores.length} />

      <div style={card("#6A5AE0", "#B066FE")}>
        <div>Average score</div>
        <Ring value={average} />
      </div>

      <div style={card("#FF5F6D", "#FF9966")}>
        <div>Best score</div>
        <Ring value={best} half />
      </div>

      <div style={card("#0093E9", "#4FD1C5")}>
        <div>Practice time</div>
        <div style={big}>{(minutes / 60).toFixed(1)} hours</div>
        <div>{minutes} minutes in total</div>
      </div>

      <div style={card("#11998E", "#38C172")}>
        <div>Improvement (first to latest)</div>
        <div style={big}>{change === null ? "—" : `${change > 0 ? "+" : ""}${change}`}</div>
        {change === null && <div>Needs two scored interviews.</div>}
      </div>

      <div style={{ ...card("#232859", "#4B3F92"), gridColumn: "1 / -1" }}>
        <div>Score trend (last 10)</div>
        {last10.length === 0 ? (
          <p>No scores yet. Finish an interview to see your trend.</p>
        ) : (
          <svg viewBox="0 0 600 150" style={{ width: "100%" }}>
            <polyline points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                      fill="none" stroke="#4FFBDF" strokeWidth="4" />
            {points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="6" fill="#FFE66D" />
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}