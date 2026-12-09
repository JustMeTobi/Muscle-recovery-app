import { describePin } from "./bodyData";
import { RED_FLAGS } from "./options";
import { Issue, Profile } from "./types";

const list = (xs: string[]) => (xs.length ? xs.join("; ") : "not specified");
const line = (label: string, v: string) => (v.trim() ? `- ${label}: ${v.trim()}\n` : "");

export function profileText(p: Profile): string {
  const t =
    line("Age", p.age) +
    line("Sex", p.sex) +
    line("Height", p.height) +
    line("Weight", p.weight) +
    line("Training", [p.trainingStyle, p.trainingFrequency].filter(Boolean).join(", ")) +
    line("Equipment I have", p.equipment.join(", ")) +
    line("Daily activity / work", p.dailyActivity) +
    line("Sleep", p.sleep) +
    line("Past injuries", p.pastInjuries);
  return t || "- (no profile filled in)\n";
}

function historyText(issue: Issue): string {
  if (!issue.logs.length) return "";
  const logs = [...issue.logs].sort((a, b) => a.date.localeCompare(b.date)).slice(-21);
  const rows = logs
    .map((l) => `  ${l.date}: pain ${l.pain}/10${l.didExercises ? ", did exercises" : ""}${l.note ? ` (${l.note})` : ""}`)
    .join("\n");
  return `\n## Pain log (most recent ${logs.length} entries)\n${rows}\n`;
}

export function buildPrompt(issue: Issue, profile: Profile): string {
  const d = issue.details;
  const painPins = issue.pins.filter((p) => p.kind === "pain");
  const spreadPins = issue.pins.filter((p) => p.kind === "spread");
  const flags = d.otherSymptoms.filter((s) => RED_FLAGS.has(s));

  const where =
    (painPins.length
      ? painPins.map((p, i) => `  ${i + 1}. ${describePin(p)}`).join("\n")
      : "  (no exact spot marked)") +
    (spreadPins.length
      ? `\n- The pain spreads / radiates to:\n${spreadPins.map((p) => `  - ${describePin(p)}`).join("\n")}`
      : "\n- It does not spread anywhere else.");

  return `You are an experienced sports physiotherapist and musculoskeletal specialist. I want your best assessment of a pain problem I have. I know you can't examine me in person, so reason it through the way a skilled clinician would, and be specific instead of generic.

## Where it hurts
- Exact spot(s) I marked on a body map:
${where}

## What the pain is like
- Type of pain: ${list(d.painTypes)}
- Intensity right now: ${d.painNow}/10, at its worst: ${d.painWorst}/10, at its best: ${d.painBest}/10
- When it hurts: ${list(d.timing)}

## What makes it worse
- ${list(d.triggers)}
${line("Details", d.triggerNotes)}
## What makes it better
- ${list(d.relief)}
${line("Details", d.reliefNotes)}
## History
- Onset: ${d.onset ? { sudden: "Sudden, at a specific moment", gradual: "Gradual, built up over time", unsure: "Not sure" }[d.onset] : "not specified"}
${line("Started", d.startedWhen)}${line("How it started / what I was doing", d.howItStarted)}${line("Doctors, scans and tests so far", d.doctorsTests)}${line("What I have tried and how it went", d.triedSoFar)}
## Other symptoms
- ${d.otherSymptoms.length ? d.otherSymptoms.join("; ") : "None of: numbness/tingling, weakness, headaches, dizziness, swelling, chest pain, fever"}
${line("Anything else", d.notes)}
## About me
${profileText(profile)}${historyText(issue)}
## What I want from you
1. **Most likely causes.** Give a ranked list of the 3–5 most likely causes (specific structures, e.g. which muscle, tendon, joint or nerve) with a rough likelihood for each and the reasoning from my description that supports or argues against it.
2. **Self-tests.** Give me simple tests I can do at home (movements, positions, pressing on spots) to tell these possibilities apart. For each test, say what a positive and a negative result would suggest.
3. **What to avoid for now** and what I can keep doing in my training.
4. **A rehab plan for home training** using only the equipment I listed: specific exercises with sets, reps, frequency and how they should feel. Split it into phases (e.g. calm it down → restore movement → build strength → back to full training) with clear signs for when to move on to the next phase.
5. **Other things that help**: heat/cold, self-massage (exactly where), posture, ergonomics, sleep position, breathing, and so on.
6. **Warning signs** that mean I should see a professional right away, and **which type of specialist** (e.g. physiotherapist, chiropractor, sports medicine doctor, neurologist) would be best for this specific problem if it doesn't improve, plus what to ask them for.
7. **Questions.** If there is anything that would change your assessment a lot, ask me up to 5 follow-up questions at the end.${
    flags.length
      ? `\n\nNote: I have also ticked these symptoms: ${flags.join("; ")}. Tell me plainly if these need urgent medical attention before anything else.`
      : ""
  }`;
}

export function buildFollowUpPrompt(issue: Issue, profile: Profile): string {
  const logs = [...issue.logs].sort((a, b) => a.date.localeCompare(b.date));
  const first = logs[0], last = logs[logs.length - 1];
  const trend = first && last && first !== last ? `My pain went from ${first.pain}/10 on ${first.date} to ${last.pain}/10 on ${last.date}.` : "";
  return `Follow-up on my "${issue.title}" problem. Here is the plan I have been following:

${issue.plan.trim() || "(no plan saved)"}

${trend}${historyText(issue)}
## About me
${profileText(profile)}
Based on this progress: is the plan working? Should I progress, regress or change anything? If the pain isn't improving as expected, what other causes should we now consider, and what should I test or try next?`;
}
