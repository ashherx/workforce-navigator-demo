"use client";
import { useRef, useState } from "react";
import { NEED_LABEL } from "@/lib/data";
import { daysSince, isStale, STALE_DAYS } from "@/lib/engine";
import { useDirectory } from "@/lib/store";
import type { Need, Provider } from "@/lib/types";

// Sample monthly referral counts. Small groups are hidden before display.
const ACTIVITY: { need: Need; count: number }[] = [
  { need: "job", count: 64 }, { need: "childcare", count: 41 }, { need: "transport", count: 33 },
  { need: "training", count: 29 }, { need: "housing", count: 18 }, { need: "utilities", count: 7 },
];
const MIN_GROUP = 10;
const FIELDS = [
  ["service", "Service"], ["nextStep", "What someone should do next"],
  ["eligibility", "Who it’s usually for"], ["phone", "Phone"],
] as const;

export function Staff() {
  const { ready, directory, log, save, reset } = useDirectory();
  const [role, setRole] = useState("all");
  const [editing, setEditing] = useState<Provider | null>(null);
  const [message, setMessage] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  if (!ready) return <p className="loading">Loading the sample directory</p>;

  const network = role === "all";
  const who = network ? "Network staff" : directory.find((p) => p.id === role)?.name ?? "Partner";
  const visible = directory.filter((p) => network || p.id === role);
  const queue = visible.filter((p) => isStale(p));
  const today = () => new Date().toISOString().slice(0, 10);

  function edit(p: Provider) {
    setEditing({ ...p });
    dialog.current?.showModal();
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const before = directory.find((p) => p.id === editing.id)!;
    const changed = FIELDS.filter(([k]) => before[k] !== editing[k]).map(([, label]) => label.toLowerCase());
    if (before.evenings !== editing.evenings) changed.push("evening hours");
    save({ ...editing, checked: today(), flag: undefined }, who, `${editing.name}: ${changed.length ? `changed ${changed.join(", ")}` : "confirmed, no changes"}`);
    setMessage(`Saved ${editing.name}. New plans use these details.`);
    dialog.current?.close();
  }

  return (
    <div className="staff">
      <div className="staff-head">
        <h1>Keep the directory right</h1>
        <label className="field">
          <span>View as</span>
          <select value={role} onChange={(e) => { setRole(e.target.value); setMessage(""); }}>
            <option value="all">Network staff, all partners</option>
            {directory.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
      </div>
      <p className="lead">Edit a service here, then build a plan to see the change. Your edits stay in this browser. This demo has no sign-in.</p>
      <p role="status" className={message ? "notice" : "sr"}>{message}</p>

      <section aria-labelledby="queue">
        <h2 id="queue">{queue.length ? `${queue.length} to review` : "Nothing to review"}</h2>
        {queue.length > 0 && (
          <ul className="queue">
            {queue.map((p) => (
              <li key={p.id}>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.flag ?? `Not checked for ${daysSince(p.checked)} days. The limit is ${STALE_DAYS}.`}</p>
                </div>
                <button className="secondary" onClick={() => edit(p)}>Review<span className="sr"> {p.name}</span></button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="directory">
        <h2 id="directory">Directory</h2>
        <div className="scroll" tabIndex={0} role="region" aria-labelledby="directory">
          <table>
            <thead><tr><th>Provider</th><th>Helps with</th><th>Service</th><th>Checked</th><th><span className="sr">Edit</span></th></tr></thead>
            <tbody>
              {visible.map((p) => (
                <tr key={p.id}>
                  <th scope="row">{p.name}</th>
                  <td>{NEED_LABEL[p.need]}</td>
                  <td>{p.service}</td>
                  <td>{p.checked}</td>
                  <td><button className="plain" onClick={() => edit(p)}>Edit<span className="sr"> {p.name}</span></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="two">
        {network && (
          <section aria-labelledby="activity">
            <h2 id="activity">Referrals this month</h2>
            <p>Sample numbers. Groups under {MIN_GROUP} are hidden to protect privacy.</p>
            <table>
              <thead><tr><th>Need</th><th>Referrals</th></tr></thead>
              <tbody>
                {ACTIVITY.map((a) => (
                  <tr key={a.need}><th scope="row">{NEED_LABEL[a.need]}</th><td>{a.count < MIN_GROUP ? `Under ${MIN_GROUP}` : a.count}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <section aria-labelledby="log">
          <h2 id="log">Change history</h2>
          {log.length === 0 ? <p>No changes yet. Save a service to see it here.</p> : (
            <ul className="log">
              {log.filter((c) => network || c.who === who).map((c) => (
                <li key={c.at}>{c.what}<span>{c.who}, {new Date(c.at).toLocaleString("en-US")}</span></li>
              ))}
            </ul>
          )}
          <button className="plain" onClick={() => { reset(); setMessage("The sample directory is back to how it started."); }}>Reset the sample data</button>
        </section>
      </div>

      <dialog ref={dialog} aria-labelledby="edit-title" onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={submit}>
            <h2 id="edit-title">{editing.name}</h2>
            {editing.flag && <p className="notice">{editing.flag}</p>}
            {FIELDS.map(([key, label]) => (
              <label key={key} className="field">
                <span>{label}</span>
                {key === "phone" || key === "service"
                  ? <input required maxLength={120} value={editing[key]} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />
                  : <textarea required rows={2} maxLength={300} value={editing[key]} onChange={(e) => setEditing({ ...editing, [key]: e.target.value })} />}
              </label>
            ))}
            <label className="pick solo">
              <input type="checkbox" checked={editing.evenings} onChange={(e) => setEditing({ ...editing, evenings: e.target.checked })} />
              Open evenings or weekends
            </label>
            <div className="actions">
              <button className="primary">Save and mark checked</button>
              <button type="button" className="plain" onClick={() => dialog.current?.close()}>Cancel</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
