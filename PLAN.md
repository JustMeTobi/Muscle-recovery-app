# Muscle Recovery App: Plan (draft v0.1)

## The idea in one sentence
Tap where it hurts on a body map, describe the pain, and get a list of what it **might** be,
plus exercises and other ways to make it better.

## Decisions so far
- **Platform:** web app that works on the phone (PWA, can be added to the home screen). React + Vite + TypeScript.
- **"What could it be":** rule-based database first (offline, free), AI explanations added later.
- **Audience:** just me. Everything is saved on the device and there are no accounts.
- **Extra features wanted:** pain tracking over time, exercise plans + reminders, training/sport profile.
- **Diagnosis = AI prompt (v0.2):** instead of built-in rules, the app builds a detailed prompt to paste into an AI.
- **Exact spot:** pins at the exact tapped point (not just whole muscles), plus "spreads to" pins.
- **Training:** home training. **Language:** English.

## Status
- [x] Body map with pins, zoom, front/back
- [x] Pain description form + red-flag warnings
- [x] AI assessment prompt + progress check-in prompt
- [x] Daily pain log, exercise tick-off, chart, saved plan
- [x] Profile (home training, equipment) + backup/restore
- [ ] Reminders/notifications (needs a service worker)
- [ ] Finer muscle detail (rotator cuff, serratus, scalenes as separate areas)
- [ ] Optional: call an AI directly from the app instead of copy/paste

---

## 1. Main user flow

1. **Pick the spot**: a front/back body map (like the reference picture). Tapping a muscle
   highlights it and shows its name (e.g. "Trapezius (Upper Back)"). You can pick more than one.
2. **Describe the pain** with a short guided form:
   - Type: sharp / dull / burning / tingling / stiff / throbbing / cramping
   - How bad: 0–10 slider
   - When: at rest / when moving / at night / in the morning / during or after training
   - How it started: sudden (a specific moment) or slowly over time
   - How long: days / weeks / months
   - What makes it worse or better
   - Free text: "anything else?"
3. **Red-flag check**: a few safety questions (numbness, loss of strength, swelling after a
   fall, fever, chest pain, and so on). If any answer is yes, the app says **"See a doctor"**
   before it shows anything else.
4. **Results**:
   - **Possible causes**, ranked (e.g. muscle strain, overuse or tendinopathy, DOMS,
     trigger point, referred pain from somewhere else), each with a short "why we think this".
   - **Exercises**: stretches, mobility work and strengthening, with sets/reps, a picture or
     animation, and difficulty level.
   - **Other methods**: heat or ice, rest or load management, massage or foam rolling,
     sleep, posture, ergonomics.
   - **When to see a professional.**
5. **Track it** (optional): save the issue, log pain daily, and see if it improves.

---

## 2. Screens
| Screen | What's on it |
|---|---|
| Home | "Where does it hurt?" button + your active issues |
| Body map | Front/back toggle, zoom, tap to highlight, muscle name label |
| Pain form | The guided questions above |
| Results | Possible causes · Exercises · Other methods · See a doctor if… |
| Exercise detail | Steps, picture/video, sets/reps, common mistakes |
| My issues / history | Pain log chart over time, exercise checklist |
| Settings | Profile (age, activity level, sport), units, disclaimer |

---

## 3. How the "what could it be" part works (two options)

**A. Rule-based (offline, predictable, free)**
A hand-written database: `muscle → common conditions → matching symptoms → exercises`.
Answers are scored against the conditions. Easy to check and safe, but limited.

**B. AI-assisted (smarter, handles free text)**
Send the muscle + answers to an AI model (e.g. Claude) with strict instructions:
always add a disclaimer, always run the red-flag check, only suggest exercises from
our exercise library. Better at handling unusual descriptions, but needs internet and an API key,
and costs a little per request.

**Recommendation:** start with A for the MVP and add B as an "explain more / ask a follow-up" feature.

---

## 4. Body map: how to build it
- Draw the body as an **SVG** with each muscle as its own clickable shape (an `id` per muscle).
  This makes highlighting, hover names and multi-select easy.
- The reference image is good for the look and colors, but we should **draw our own**
  (or use an openly licensed anatomy SVG) rather than ship that image.
- Start with the ~15 muscle groups in the picture, and add finer detail later
  (e.g. split "Deltoids" into front/side/rear, add rotator cuff, hip flexors, neck, lower back).

Starting muscle list: Neck, Trapezius, Deltoids, Pectorals, Biceps, Triceps, Forearm flexors/extensors,
Abs/Obliques, Latissimus dorsi, Lower back (erector spinae), Glutes, Hip flexors, Quadriceps,
Hamstrings, Adductors, Calves, Tibialis anterior.

---

## 5. Tech stack (suggested; depends on your answers)
| Option | Good for |
|---|---|
| **Web app (React + Vite), works on phone too (PWA)** | Fastest to build and test, runs everywhere |
| React Native / Expo | Real iOS/Android app in the stores |
| Data saved on the device (IndexedDB/localStorage), no backend | Chosen: personal use only |

---

## 6. Build phases
1. **MVP**: body map (front/back, ~17 muscles) → pain form → rule-based results → exercise list.
   Data saved on the device.
2. **Tracking**: save issues, daily pain log, progress chart, exercise checklist and reminders.
3. **Smarter**: AI follow-up questions and explanations, more detailed muscles, exercise videos.
4. **Profile-aware advice**: your sport or gym routine changes the advice
   (e.g. "swap heavy deadlifts for hip thrusts this week").

---

## 7. Safety and legal (important)
- Clear disclaimer: "This is not a medical diagnosis."
- Red-flag screening always runs **before** any suggestions.
- Wording: "could be" / "commonly caused by", never "you have X".
- Exercise content should be reviewed (ideally by a physio) before a public release.
- If health data is stored online, handle it carefully (privacy, GDPR in the EU).
