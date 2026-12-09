# Muscle Recovery

A phone-friendly web app for working out muscle pain:

1. **Pin the exact spot**: tap where it hurts on a front/back body map (zoom in for precision).
   Mark separate "spreads to" spots if the pain travels.
2. **Describe it**: pain type, intensity, what makes it worse or better, how it started,
   other symptoms, what doctors have checked, and what you've tried.
3. **Get an AI prompt**: a detailed, structured prompt you copy into Claude, ChatGPT or another AI.
   It asks for ranked likely causes, home self-tests to tell them apart, a phased rehab plan
   using your home-training equipment, and warning signs.
4. **Track it**: log your pain daily, tick off your rehab exercises, see the trend on a chart,
   keep the AI's plan with the issue, and generate a "check-in" prompt that sends your progress
   back to the AI so it can adjust the plan.

Your profile (age, training, equipment, work, sleep) is added to every prompt.
All data stays in your browser (localStorage). Use **Profile → Download backup** now and then.

> Not a medical diagnosis. The app warns you about symptoms that need a doctor quickly.

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # builds one self-contained file: dist/index.html
```

## Put it on your phone

`dist/index.html` is a single file that works on any static host.
The included GitHub Actions workflow (`.github/workflows/pages.yml`) publishes it to GitHub Pages
on every push to `main` (turn on Settings → Pages → Source: GitHub Actions). Open the URL on your
phone and choose **Add to Home Screen**.

## Code map

| File | What it does |
|---|---|
| `src/bodyData.ts` | Body outline, muscle regions, and how a pin becomes a precise text description |
| `src/BodyMap.tsx` | The tappable map: front/back, zoom, pins |
| `src/IssueWizard.tsx` | Where → Describe → AI prompt |
| `src/prompt.ts` | Builds the assessment and check-in prompts |
| `src/IssueView.tsx` | Daily log, chart, plan, prompts for one issue |
| `src/ProfileView.tsx` | Your profile + backup/restore |
| `src/options.ts` | All the answer choices (pain types, triggers, symptoms, equipment) |
