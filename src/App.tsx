import { useState } from "react";
import BodyMap from "./BodyMap";
import IssueView from "./IssueView";
import IssueWizard from "./IssueWizard";
import ProfileView from "./ProfileView";
import { useIssues, useProfile } from "./storage";
import { Issue } from "./types";

type Screen =
  | { name: "home" }
  | { name: "new" }
  | { name: "edit"; id: string }
  | { name: "issue"; id: string }
  | { name: "profile" };

export default function App() {
  const [issues, setIssues] = useIssues();
  const [profile, setProfile] = useProfile();
  const [screen, setScreenRaw] = useState<Screen>({ name: "home" });
  const go = (s: Screen) => {
    setScreenRaw(s);
    window.scrollTo(0, 0);
  };

  const upsert = (issue: Issue) =>
    setIssues((all) => (all.some((i) => i.id === issue.id) ? all.map((i) => (i.id === issue.id ? issue : i)) : [issue, ...all]));
  const find = (id: string) => issues.find((i) => i.id === id);

  let body: React.ReactNode;
  if (screen.name === "new" || screen.name === "edit") {
    const existing = screen.name === "edit" ? find(screen.id) : undefined;
    body = (
      <IssueWizard
        key={screen.name === "edit" ? screen.id : "new"}
        existing={existing}
        profile={profile}
        onSave={upsert}
        onCancel={() => go(existing ? { name: "issue", id: existing.id } : { name: "home" })}
        onDone={(i) => go({ name: "issue", id: i.id })}
      />
    );
  } else if (screen.name === "issue" && find(screen.id)) {
    const issue = find(screen.id)!;
    body = (
      <IssueView
        key={issue.id}
        issue={issue}
        profile={profile}
        onChange={upsert}
        onEdit={() => go({ name: "edit", id: issue.id })}
        onDelete={() => {
          setIssues((all) => all.filter((i) => i.id !== issue.id));
          go({ name: "home" });
        }}
        onBack={() => go({ name: "home" })}
      />
    );
  } else if (screen.name === "profile") {
    body = <ProfileView profile={profile} onChange={setProfile} onBack={() => go({ name: "home" })} />;
  } else {
    body = <Home issues={issues} onNew={() => go({ name: "new" })} onOpen={(id) => go({ name: "issue", id })} profileEmpty={!profile.age && !profile.dailyActivity} onProfile={() => go({ name: "profile" })} />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => go({ name: "home" })}>
          <span className="logo" /> Muscle Recovery
        </button>
        <button className="link" onClick={() => go({ name: "profile" })}>Profile</button>
      </header>
      <main>{body}</main>
      <footer className="disclaimer">
        Not a medical diagnosis. AI answers can be wrong. Seek urgent care for chest pain, sudden weakness or numbness, loss of
        bladder/bowel control, or pain after an accident.
      </footer>
    </div>
  );
}

function Home({ issues, onNew, onOpen, profileEmpty, onProfile }: {
  issues: Issue[];
  onNew: () => void;
  onOpen: (id: string) => void;
  profileEmpty: boolean;
  onProfile: () => void;
}) {
  const active = issues.filter((i) => !i.resolved);
  const resolved = issues.filter((i) => i.resolved);
  const card = (i: Issue) => {
    const last = [...i.logs].sort((a, b) => b.date.localeCompare(a.date))[0];
    return (
      <button key={i.id} className="issue-card" onClick={() => onOpen(i.id)}>
        <div className="issue-thumb"><BodyMap pins={i.pins} readOnly compact /></div>
        <div>
          <div className="issue-title">{i.title}</div>
          <div className="muted small">
            {last ? `Last log ${last.date}: ${last.pain}/10` : "No logs yet"} · {i.logs.length} entries
          </div>
        </div>
      </button>
    );
  };
  return (
    <div className="screen">
      <section className="hero">
        <h1>Where does it hurt?</h1>
        <p className="muted">Pin the exact spot, describe it, and get a detailed prompt to paste into an AI. Then track how it improves.</p>
        <button className="btn primary big" onClick={onNew}>+ New pain issue</button>
      </section>
      {profileEmpty && (
        <button className="card nudge" onClick={onProfile}>
          <strong>Fill in your profile</strong>
          <span className="muted small">Age, home-training setup and equipment make the AI's advice much better →</span>
        </button>
      )}
      {active.length > 0 && <h3>Active</h3>}
      {active.map(card)}
      {resolved.length > 0 && <h3>Resolved</h3>}
      {resolved.map(card)}
    </div>
  );
}
