import { useState } from "react";
import BodyMap from "./BodyMap";
import { regionLabel } from "./bodyData";
import PainChart from "./PainChart";
import { buildFollowUpPrompt, buildPrompt } from "./prompt";
import { dateKey, today } from "./storage";
import { Issue, Profile } from "./types";
import { PromptBox, Slider } from "./ui";

interface Props {
  issue: Issue;
  profile: Profile;
  onChange: (issue: Issue) => void;
  onEdit: () => void;
  onDelete: () => void;
  onBack: () => void;
}

export default function IssueView({ issue, profile, onChange, onEdit, onDelete, onBack }: Props) {
  const existingToday = issue.logs.find((l) => l.date === today());
  const [pain, setPain] = useState(existingToday?.pain ?? issue.details.painNow);
  const [did, setDid] = useState(existingToday?.didExercises ?? false);
  const [note, setNote] = useState(existingToday?.note ?? "");
  const [date, setDate] = useState(today());
  const [saved, setSaved] = useState(false);
  const [promptKind, setPromptKind] = useState<"none" | "first" | "follow">("none");
  const [planDraft, setPlanDraft] = useState(issue.plan);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const update = (patch: Partial<Issue>) => onChange({ ...issue, ...patch, updatedAt: new Date().toISOString() });

  function saveLog() {
    const logs = issue.logs.filter((l) => l.date !== date);
    logs.push({ date, pain, didExercises: did, note: note.trim() });
    update({ logs });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  const sorted = [...issue.logs].sort((a, b) => b.date.localeCompare(a.date));
  const streak = (() => {
    let n = 0;
    const d = new Date(today() + "T00:00");
    for (;;) {
      const key = dateKey(d);
      const e = issue.logs.find((l) => l.date === key);
      if (!e?.didExercises) break;
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  })();

  return (
    <div className="screen">
      <button className="link back" onClick={onBack}>← All issues</button>
      <h2>{issue.title}{issue.resolved && <span className="tag">resolved</span>}</h2>
      <p className="muted small">{issue.pins.filter((p) => p.kind === "pain").map(regionLabel).join(" · ")}</p>

      <section className="card">
        <h3>Log {date === today() ? "today" : date}</h3>
        <Slider label="Pain" value={pain} onChange={setPain} />
        <label className="check">
          <input type="checkbox" checked={did} onChange={(e) => setDid(e.target.checked)} /> I did my rehab exercises
        </label>
        <input placeholder="Note (optional), e.g. 'slept badly', 'heavy leg day'" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="row">
          <input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value || today())} />
          <button className="btn primary" onClick={saveLog}>{saved ? "Saved ✓" : "Save"}</button>
        </div>
      </section>

      <section className="card">
        <h3>Progress {streak > 1 && <span className="tag good">{streak}-day exercise streak</span>}</h3>
        <PainChart logs={issue.logs} />
        {sorted.length > 0 && (
          <details>
            <summary>All entries ({sorted.length})</summary>
            <table className="logtable">
              <thead><tr><th>Date</th><th>Pain</th><th>Exercises</th><th>Note</th><th /></tr></thead>
              <tbody>
                {sorted.map((l) => (
                  <tr key={l.date}>
                    <td>{l.date}</td><td>{l.pain}</td><td>{l.didExercises ? "✓" : "–"}</td><td>{l.note}</td>
                    <td><button className="link" onClick={() => update({ logs: issue.logs.filter((x) => x.date !== l.date) })}>✕</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </section>

      <section className="card">
        <h3>Ask the AI</h3>
        <div className="seg wide">
          <button className={promptKind === "first" ? "on" : ""} onClick={() => setPromptKind(promptKind === "first" ? "none" : "first")}>Full assessment</button>
          <button className={promptKind === "follow" ? "on" : ""} onClick={() => setPromptKind(promptKind === "follow" ? "none" : "follow")}>Check-in</button>
        </div>
        <p className="muted small">
          {promptKind === "follow"
            ? "Sends your saved plan and pain log so the AI can adjust the plan."
            : "Includes your description, profile and pain log so far."}
        </p>
        {promptKind === "first" && <PromptBox text={buildPrompt(issue, profile)} />}
        {promptKind === "follow" && <PromptBox text={buildFollowUpPrompt(issue, profile)} />}
      </section>

      <section className="card">
        <h3>My plan</h3>
        <p className="muted small">Paste the AI's answer or your exercise plan here, so you have it with you every day.</p>
        <textarea rows={planDraft ? 12 : 4} value={planDraft} onChange={(e) => setPlanDraft(e.target.value)} placeholder="Paste the plan here…" />
        {planDraft !== issue.plan && <button className="btn primary" onClick={() => update({ plan: planDraft })}>Save plan</button>}
      </section>

      <section className="card">
        <h3>Location</h3>
        <BodyMap pins={issue.pins} readOnly />
      </section>

      <div className="bar">
        <button className="btn" onClick={onEdit}>Edit description</button>
        <button className="btn" onClick={() => update({ resolved: !issue.resolved })}>{issue.resolved ? "Reopen" : "Mark as resolved"}</button>
        {confirmDelete ? (
          <button className="btn danger" onClick={onDelete} onBlur={() => setConfirmDelete(false)}>Tap again to delete everything</button>
        ) : (
          <button className="btn danger" onClick={() => setConfirmDelete(true)}>Delete</button>
        )}
      </div>
    </div>
  );
}
