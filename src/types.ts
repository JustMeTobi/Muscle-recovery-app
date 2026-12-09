export type View = "front" | "back";
export type PinKind = "pain" | "spread";

export interface Pin {
  id: string;
  view: View;
  x: number; // SVG coordinates (viewBox 0 0 200 440)
  y: number;
  kind: PinKind;
  regionId: string;
}

export interface PainDetails {
  painTypes: string[];
  painNow: number;
  painWorst: number;
  painBest: number;
  triggers: string[];
  triggerNotes: string;
  relief: string[];
  reliefNotes: string;
  onset: "" | "sudden" | "gradual" | "unsure";
  startedWhen: string;
  howItStarted: string;
  timing: string[];
  otherSymptoms: string[];
  doctorsTests: string;
  triedSoFar: string;
  notes: string;
}

export interface LogEntry {
  date: string; // YYYY-MM-DD
  pain: number;
  didExercises: boolean;
  note: string;
}

export interface Issue {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  pins: Pin[];
  details: PainDetails;
  logs: LogEntry[];
  plan: string; // the plan the user pastes back from the AI
  resolved: boolean;
}

export interface Profile {
  age: string;
  sex: string;
  height: string;
  weight: string;
  trainingStyle: string;
  trainingFrequency: string;
  equipment: string[];
  dailyActivity: string;
  sleep: string;
  pastInjuries: string;
}

export const emptyDetails = (): PainDetails => ({
  painTypes: [],
  painNow: 3,
  painWorst: 6,
  painBest: 1,
  triggers: [],
  triggerNotes: "",
  relief: [],
  reliefNotes: "",
  onset: "",
  startedWhen: "",
  howItStarted: "",
  timing: [],
  otherSymptoms: [],
  doctorsTests: "",
  triedSoFar: "",
  notes: "",
});

export const emptyProfile = (): Profile => ({
  age: "",
  sex: "",
  height: "",
  weight: "",
  trainingStyle: "Home training",
  trainingFrequency: "",
  equipment: ["Bodyweight only"],
  dailyActivity: "",
  sleep: "",
  pastInjuries: "",
});
