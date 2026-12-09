import { useState } from "react";
import BodyMap from "./BodyMap";
import { regionLabel } from "./bodyData";
import { OTHER_SYMPTOMS, PAIN_TYPES, RED_FLAGS, RELIEF, TIMING, TRIGGERS } from "./options";
import { buildPrompt } from "./prompt";
import { today, uid } from "./storage";
import { emptyDetails, Issue, PainDetails, Profile } from "./types";
import { Chips, Field, PromptBox, Slider } from "./ui";

interface Props {
  existing?: Issue;
  profile: Profile;
  onSave: (issue: Issue) => void;
  onCancel: () => void;
  onDone: (issue: Issue) => void;
}

export default function IssueWizard({ existing, profile, onSave, onCancel, onDone }: Props) {
  const [step, setStep] = useState(0);
  const [issue, setIssue] = useState<Issue>(
    () =>
      existing ?? {
        id: uid(),
        title: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        pins: [],
        details: emptyDetails(),
        logs: [],
        plan: "",
        resolved: false,
      },
  );
  const d = issue.details;
  const set = <K extends keyof PainDetails>(k: K, v: PainDetails[K]) =>
    setIssue((i) => ({ ...i, details: { ...i.details, [k]: v } }));

  const painPins = issue.pins.filter((p) => p.kind === "pain");
  const autoTitle = painPins[0] ? regionLabel(painPins[0]) : "";
  const flags = d.otherSymptoms.filter((s) => RED_FLAGS.has(s));

  function finish() {
    const done: Issue = {
      ...issue,
      title: issue.title.trim() || autoTitle || "Pain",
      updatedAt: new Date().toISOString(),
      // first assessment also counts as today's pain log entry
      logs: issue.logs.length ? issue.logs : [{ date: today(), pain: d.painNow, didExercises: false, note: "First assessment" }],
    };
    setIssue(done);
    onSave(done);
    setStep(2);
  }

  return (
    <div className="screen">
      <div className="steps">
        {["Where", "Describe", "AI prompt"].map((s, i) => (
          <button key={s} className={`step ${i === step ? "on" : ""} ${i < step ? "done" : ""}`}
            onClick={() => {
              if (i === step || (i > 0 && !painPins.length)) return;
              if (i === 2) finish();
              else setStep(i);
            }}>
            <span>{i + 1}</span>{s}
          </button>
        ))}
      </div>

      {step === 0 && (
        <>
          <h2>Where does it hurt?</h2>
          <p className="muted">Mark the exact spot. Switch to <em>Spreads to</em> for places the pain travels to.</p>
          <BodyMap pins={issue.pins} onChange={(pins) => setIssue((i) => ({ ...i, pins }))} />
          {issue.pins.length > 0 && (
            <ul className="pinlist">
              {issue.pins.map((p) => (
                <li key={p.id}>
                  <span className={`dot ${p.kind}`} />
                  <span>{regionLabel(p)}<br /><span className="muted small">{p.kind === "pain" ? "Hurts here" : "Spreads here"} · {p.view} view</span></span>
                  <button className="link" onClick={() => setIssue((i) => ({ ...i, pins: i.pins.filter((x) => x.id !== p.id) }))}>remove</button>
                </li>
              ))}
            </ul>
          )}
          <div className="bar">
            <button className="btn" onClick={onCancel}>Cancel</button>
            <button className="btn primary" disabled={!painPins.length} onClick={() => setStep(1)}>Next: describe it →</button>
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h2>Describe the pain</h2>
          <Field label="Name this problem">
            <input value={issue.title} placeholder={autoTitle || "e.g. Upper back pain"} onChange={(e) => setIssue((i) => ({ ...i, title: e.target.value }))} />
          </Field>
          <Field label="What does it feel like?"><Chips options={PAIN_TYPES} value={d.painTypes} onChange={(v) => set("painTypes", v)} /></Field>
          <Field label="How bad is it?">
            <Slider label="Right now" value={d.painNow} onChange={(v) => set("painNow", v)} />
            <Slider label="At its worst" value={d.painWorst} onChange={(v) => set("painWorst", v)} />
            <Slider label="At its best" value={d.painBest} onChange={(v) => set("painBest", v)} />
          </Field>
          <Field label="What makes it worse?">
            <Chips options={TRIGGERS} value={d.triggers} onChange={(v) => set("triggers", v)} />
            <textarea rows={2} placeholder="Be specific, e.g. 'sharp when I turn my head right past halfway'" value={d.triggerNotes} onChange={(e) => set("triggerNotes", e.target.value)} />
          </Field>
          <Field label="What makes it better?">
            <Chips options={RELIEF} value={d.relief} onChange={(v) => set("relief", v)} />
            <textarea rows={2} placeholder="Details (optional)" value={d.reliefNotes} onChange={(e) => set("reliefNotes", e.target.value)} />
          </Field>
          <Field label="When does it hurt?"><Chips options={TIMING} value={d.timing} onChange={(v) => set("timing", v)} /></Field>
          <Field label="How did it start?">
            <div className="chips">
              {(["sudden", "gradual", "unsure"] as const).map((o) => (
                <button key={o} type="button" className={`chip ${d.onset === o ? "on" : ""}`} onClick={() => set("onset", d.onset === o ? "" : o)}>
                  {{ sudden: "Suddenly", gradual: "Gradually", unsure: "Not sure" }[o]}
                </button>
              ))}
            </div>
            <input placeholder="When did it start? e.g. '3 months ago'" value={d.startedWhen} onChange={(e) => set("startedWhen", e.target.value)} />
            <textarea rows={2} placeholder="What were you doing when it started? (optional)" value={d.howItStarted} onChange={(e) => set("howItStarted", e.target.value)} />
          </Field>
          <Field label="Any other symptoms?">
            <Chips options={OTHER_SYMPTOMS} value={d.otherSymptoms} onChange={(v) => set("otherSymptoms", v)} warn={RED_FLAGS} />
            {flags.length > 0 && (
              <div className="alert">
                <strong>Get this checked soon.</strong> {flags.join(", ")} can be a sign of something that needs a doctor or the emergency room,
                especially if it is new or getting worse. The prompt will also ask the AI about it.
              </div>
            )}
          </Field>
          <Field label="Doctors, scans and tests so far" hint="What was checked and ruled out helps the AI a lot.">
            <textarea rows={3} placeholder="e.g. 'GP said muscle tension, no scan. X-ray normal.'" value={d.doctorsTests} onChange={(e) => set("doctorsTests", e.target.value)} />
          </Field>
          <Field label="What have you tried, and did it help?">
            <textarea rows={3} placeholder="e.g. 'Stretching: helps for an hour. Massage: no change.'" value={d.triedSoFar} onChange={(e) => set("triedSoFar", e.target.value)} />
          </Field>
          <Field label="Anything else?">
            <textarea rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} />
          </Field>
          <div className="bar">
            <button className="btn" onClick={() => setStep(0)}>← Back</button>
            <button className="btn primary" onClick={finish}>Save & make prompt →</button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h2>Your AI prompt</h2>
          <p className="muted">
            Copy this and paste it into Claude, ChatGPT or another AI. When you get an answer, paste the plan into
            <strong> My plan</strong> on the issue page so you can track it.
          </p>
          <PromptBox text={buildPrompt(issue, profile)} />
          <div className="bar">
            <button className="btn" onClick={() => setStep(1)}>← Edit answers</button>
            <button className="btn primary" onClick={() => onDone(issue)}>Go to tracking →</button>
          </div>
        </>
      )}
    </div>
  );
}
