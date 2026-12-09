import { useState } from "react";

export function Chips({ options, value, onChange, warn }: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  warn?: Set<string>;
}) {
  return (
    <div className="chips">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            className={`chip ${on ? "on" : ""} ${on && warn?.has(o) ? "warn" : ""}`}
            aria-pressed={on}
            onClick={() => onChange(on ? value.filter((v) => v !== o) : [...value, o])}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span className="slider-head">
        <span>{label}</span>
        <strong className={`pain-num p${value}`}>{value}/10</strong>
      </span>
      <input type="range" min={0} max={10} step={1} value={value} onChange={(e) => onChange(+e.target.value)} />
    </label>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <div className="field-label">{label}</div>
      {hint && <div className="muted small">{hint}</div>}
      {children}
    </div>
  );
}

export function PromptBox({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers that block the clipboard API.
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  const q = encodeURIComponent(text);
  return (
    <div className="promptbox">
      <div className="prompt-actions">
        <button className="btn primary" onClick={copy}>{copied ? "Copied ✓" : "Copy prompt"}</button>
        <a className="btn" href={`https://claude.ai/new?q=${q}`} target="_blank" rel="noreferrer">Open in Claude</a>
        <a className="btn" href={`https://chatgpt.com/?q=${q}`} target="_blank" rel="noreferrer">Open in ChatGPT</a>
      </div>
      <pre className="prompt-text">{text}</pre>
    </div>
  );
}
