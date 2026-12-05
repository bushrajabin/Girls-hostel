import { useState } from "react";

export function StatusBadge({ status }) {
  const cls = status === "Solved" ? "solved" : status === "In Progress" ? "progress" : "pending";
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function StarInput({ value, onChange }) {
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          aria-label={`${i} star`}
          className={i <= value ? "on" : ""}
          onClick={() => onChange(i)}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export function Topbar({ title, children }) {
  return (
    <div className="topbar">
      <h1>{title}</h1>
      <div className="who">{children}</div>
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={`tab ${value === key ? "active" : ""}`}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export function PageLoader() {
  return <div className="empty" style={{ padding: 80 }}>Loading…</div>;
}

export function ConfigWarning() {
  return (
    <div className="container narrow">
      <div className="card">
        <h2>⚠️ Supabase setup is pending</h2>
        <p>
          Create a <code>.env</code> file in the project folder (copy <code>.env.example</code>) and
          add your <b>VITE_SUPABASE_URL</b> and <b>VITE_SUPABASE_ANON_KEY</b>. Then start or build
          the app again.
        </p>
      </div>
    </div>
  );
}

// Chhota helper: simple controlled form state
export function useForm(initial) {
  const [f, setF] = useState(initial);
  const bind = (k) => ({ value: f[k], onChange: (e) => setF((p) => ({ ...p, [k]: e.target.value })) });
  return [f, setF, bind];
}
