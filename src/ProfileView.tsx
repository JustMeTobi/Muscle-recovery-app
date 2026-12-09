import { useRef, useState } from "react";
import { EQUIPMENT } from "./options";
import { exportAll, importAll } from "./storage";
import { Profile } from "./types";
import { Chips, Field } from "./ui";

export default function ProfileView({ profile, onChange, onBack }: {
  profile: Profile;
  onChange: (p: Profile) => void;
  onBack: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => onChange({ ...profile, [k]: v });
  const text = (k: keyof Profile, label: string, placeholder = "") => (
    <Field label={label}>
      <input value={profile[k] as string} placeholder={placeholder} onChange={(e) => set(k, e.target.value as never)} />
    </Field>
  );

  function download() {
    const blob = new Blob([exportAll()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `muscle-recovery-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  }

  async function upload(f: File) {
    if (importAll(await f.text())) location.reload();
    else setMsg("That file doesn't look like a backup from this app.");
  }

  return (
    <div className="screen">
      <button className="link back" onClick={onBack}>← Back</button>
      <h2>About you</h2>
      <p className="muted">This goes into every AI prompt so the advice fits you. Saved only on this device.</p>
      <div className="grid2">
        {text("age", "Age", "e.g. 27")}
        {text("sex", "Sex", "e.g. male")}
        {text("height", "Height", "e.g. 182 cm")}
        {text("weight", "Weight", "e.g. 80 kg")}
      </div>
      {text("trainingStyle", "Training", "e.g. Home training: calisthenics + dumbbells")}
      {text("trainingFrequency", "How often", "e.g. 4x a week, 45 min")}
      <Field label="Equipment you have"><Chips options={EQUIPMENT} value={profile.equipment} onChange={(v) => set("equipment", v)} /></Field>
      {text("dailyActivity", "Work / daily activity", "e.g. desk job 8 h, lots of phone use")}
      {text("sleep", "Sleep", "e.g. 7 h, side sleeper, one pillow")}
      <Field label="Past injuries">
        <textarea rows={2} value={profile.pastInjuries} onChange={(e) => set("pastInjuries", e.target.value)} />
      </Field>

      <section className="card">
        <h3>Backup</h3>
        <p className="muted small">Your data only lives in this browser. Download a backup now and then.</p>
        <div className="row">
          <button className="btn" onClick={download}>Download backup</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>Restore backup</button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
        {msg && <p className="alert">{msg}</p>}
      </section>
    </div>
  );
}
