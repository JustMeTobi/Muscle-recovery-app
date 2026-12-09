import { useState } from "react";
import { LogEntry } from "./types";

// Single-series line chart of pain 0–10 over time. One series, so no legend;
// thin 2px line, 8px markers, quiet grid, tap/hover a point for its value.
export default function PainChart({ logs }: { logs: LogEntry[] }) {
  const [active, setActive] = useState<number | null>(null);
  const data = [...logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  if (data.length < 2) {
    return <p className="muted small">Log your pain on 2 or more days to see a chart.</p>;
  }

  const W = 320, H = 150, L = 26, R = 14, T = 12, B = 22;
  const t0 = Date.parse(data[0].date), t1 = Date.parse(data[data.length - 1].date);
  const x = (d: string) => L + ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * (W - L - R);
  const y = (v: number) => T + (1 - v / 10) * (H - T - B);
  const pts = data.map((d) => [x(d.date), y(d.pain)] as const);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  const fmt = (d: string) => new Date(d + "T00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const last = data.length - 1;
  const shown = active ?? last;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Pain over time" onPointerLeave={() => setActive(null)}>
        {[0, 5, 10].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="grid" />
            <text x={L - 6} y={y(v) + 3} className="axis" textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={L} y={H - 6} className="axis">{fmt(data[0].date)}</text>
        <text x={W - R} y={H - 6} className="axis" textAnchor="end">{fmt(data[last].date)}</text>
        <path d={path} className="line" />
        {active !== null && <line x1={pts[active][0]} x2={pts[active][0]} y1={T} y2={H - B} className="crosshair" />}
        {pts.map((p, i) => (
          <g key={data[i].date}>
            <circle cx={p[0]} cy={p[1]} r={i === shown ? 5 : 4} className={data[i].didExercises ? "marker" : "marker hollow"} />
            {/* hit target bigger than the mark */}
            <rect
              x={p[0] - 10} y={T} width={20} height={H - T - B} fill="transparent"
              onPointerEnter={() => setActive(i)} onPointerDown={() => setActive(i)}
            />
          </g>
        ))}
      </svg>
      <p className="chart-readout">
        <strong>{fmt(data[shown].date)}</strong>: pain {data[shown].pain}/10
        {data[shown].didExercises ? " · did exercises" : ""}
        {data[shown].note ? ` · ${data[shown].note}` : ""}
      </p>
      <p className="muted small">Filled dot = did exercises that day, hollow dot = didn't.</p>
    </div>
  );
}
