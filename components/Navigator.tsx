"use client";
import { useEffect, useRef, useState } from "react";
import { AGE_LABEL, EDUCATION_LABEL, NEED_LABEL, OCCUPATIONS } from "@/lib/data";
import { buildPlan, careerSteps, unmetNeeds } from "@/lib/engine";
import { useDirectory } from "@/lib/store";
import { AGES, EDUCATION, NEEDS, type Age, type Education, type Need, type Profile } from "@/lib/types";
import { MAX_MESSAGE, mergeProfiles, type Understanding } from "@/lib/understand";
import { HumanHelp, UrgentHelp } from "./Help";

type Stage = "start" | "questions" | "plan" | "urgent";

const EXAMPLES = [
  "I work nights in a warehouse and need childcare so I can train for something better.",
  "I was laid off from my cashier job and my power bill is past due.",
  "I'm 17 and want my first job, but I don't have a ride.",
];

export function Navigator() {
  const { ready, directory } = useDirectory();
  const [stage, setStage] = useState<Stage>("start");
  const [text, setText] = useState("");
  const [profile, setProfile] = useState<Profile>({ needs: [] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  // Move focus to the new heading so keyboard and screen reader users follow along.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [stage]);

  async function understand(message: string): Promise<Understanding | null> {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/understand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: message }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return null; }
      return data;
    } catch {
      setError("Your message didn’t go through. Try again, or choose from the list.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function start(e: React.FormEvent) {
    e.preventDefault();
    const message = text.trim();
    if (!message && !profile.needs.length) {
      setError("Tell us what’s going on, or choose at least one thing from the list.");
      return;
    }
    let next = profile;
    if (message) {
      const result = await understand(message);
      if (!result) return;
      if (result.urgent) { setStage("urgent"); return; }
      next = mergeProfiles(profile, result.profile);
      if (!next.needs.length) {
        setError("We couldn’t match that to a service. Choose what you need from the list.");
        return;
      }
    }
    setProfile(next);
    setStage("questions");
  }

  function restart() {
    setProfile({ needs: [] });
    setText("");
    setDone([]);
    setError("");
    setStage("start");
  }

  const toggle = (need: Need) =>
    setProfile((p) => ({
      ...p,
      needs: p.needs.includes(need) ? p.needs.filter((n) => n !== need) : [...p.needs, need],
    }));

  if (stage === "urgent") {
    return <UrgentHelp headingRef={heading} onBack={() => { setText(""); setStage("start"); }} />;
  }

  if (stage === "questions") {
    const career = profile.needs.some((n) => n === "job" || n === "training" || n === "coaching");
    const hours = career || profile.needs.includes("childcare");
    return (
      <form className="narrow" onSubmit={(e) => { e.preventDefault(); setStage("plan"); }}>
        <h1 ref={heading} tabIndex={-1}>A few quick questions</h1>
        <p className="lead">Skip any you’d rather not answer. You’ll still get a plan.</p>

        <fieldset>
          <legend>We’ll look for</legend>
          <div className="picks">
            {NEEDS.map((n) => (
              <label key={n} className="pick">
                <input type="checkbox" checked={profile.needs.includes(n)} onChange={() => toggle(n)} />
                {NEED_LABEL[n]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>How old are you?</legend>
          <p className="hint">Some services are only for certain ages.</p>
          <div className="picks">
            {AGES.map((a: Age) => (
              <label key={a} className="pick">
                <input type="radio" name="age" checked={profile.age === a} onChange={() => setProfile({ ...profile, age: a })} />
                {AGE_LABEL[a]}
              </label>
            ))}
          </div>
        </fieldset>

        {career && (
          <div className="pair">
            <label className="field">
              <span>What work do you do now, or did last?</span>
              <select value={profile.work ?? ""} onChange={(e) => setProfile({ ...profile, work: e.target.value || undefined })}>
                <option value="">Skip, or not listed</option>
                {OCCUPATIONS.map((o) => <option key={o.id} value={o.id}>{o.title}</option>)}
              </select>
            </label>
            <label className="field">
              <span>How far did you get in school?</span>
              <select value={profile.education ?? ""} onChange={(e) => setProfile({ ...profile, education: (e.target.value || undefined) as Education | undefined })}>
                <option value="">Skip</option>
                {EDUCATION.map((v) => <option key={v} value={v}>{EDUCATION_LABEL[v]}</option>)}
              </select>
            </label>
          </div>
        )}

        {hours && (
          <label className="pick solo">
            <input type="checkbox" checked={Boolean(profile.evenings)} onChange={(e) => setProfile({ ...profile, evenings: e.target.checked || undefined })} />
            I need evening or weekend hours
          </label>
        )}

        <div className="actions">
          <button className="primary" disabled={!ready || !profile.needs.length}>Show my plan</button>
          <button type="button" className="plain" onClick={restart}>Start over</button>
        </div>
        {!profile.needs.length && <p role="status" className="hint">Choose at least one thing to look for.</p>}
      </form>
    );
  }

  if (stage === "plan") {
    const steps = buildPlan(profile, directory);
    const careers = careerSteps(profile);
    const missing = unmetNeeds(profile, directory);
    const from = OCCUPATIONS.find((o) => o.id === profile.work);
    return (
      <div className="plan">
        <section aria-labelledby="plan-title">
          <h1 id="plan-title" ref={heading} tabIndex={-1}>
            {steps.length ? `Your plan has ${steps.length} ${steps.length === 1 ? "stop" : "stops"}` : "We don’t have a match yet"}
          </h1>
          <p className="lead">
            {steps.length
              ? "Start at the top. You can work on more than one at a time."
              : "Nothing in the sample directory fits these answers. Change them, or ask for a person."}
          </p>
          <ol className="route">
            {steps.map(({ provider: p, stage: group, reasons, stale }, i) => {
              const finished = done.includes(p.id);
              return (
                <li key={p.id} data-stage={group} data-done={finished || undefined}>
                  {(i === 0 || steps[i - 1].stage !== group) && <p className="leg">{group}</p>}
                  <h2>{p.service}</h2>
                  <p className="org">{p.name}, <a href={`tel:${p.phone}`}>{p.phone}</a></p>
                  <p><strong>Do this next:</strong> {p.nextStep}</p>
                  <p><strong>Why it’s here:</strong> {reasons.join(" ")}</p>
                  <p className="fine">
                    {p.eligibility} They decide who qualifies. Last checked {new Date(`${p.checked}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.
                    {stale && <strong> These details may have changed, so call before you go.</strong>}
                  </p>
                  <label className="tick">
                    <input type="checkbox" checked={finished} onChange={() => setDone((d) => finished ? d.filter((x) => x !== p.id) : [...d, p.id])} />
                    I’ve done this<span className="sr">: {p.service}</span>
                  </label>
                </li>
              );
            })}
          </ol>
          {missing.length > 0 && (
            <p className="notice">We couldn’t find a service for: {missing.map((n) => NEED_LABEL[n].toLowerCase()).join(", ")}. A person may know of one.</p>
          )}
          <div className="actions no-print">
            <button className="primary" onClick={() => window.print()}>Print or save my plan</button>
            <button className="plain" onClick={() => setStage("questions")}>Change my answers</button>
            <button className="plain" onClick={restart}>Start over</button>
          </div>
        </section>

        <div className="side">
          {careers.length > 0 && from && (
            <section aria-labelledby="careers-title">
              <h2 id="careers-title">Jobs that build on what you know</h2>
              <p>Compared with {from.title.toLowerCase()} at about ${from.wage.toFixed(2)} an hour. Sample wages.</p>
              <ul className="careers">
                {careers.map((c) => (
                  <li key={c.occupation.id}>
                    <h3>{c.occupation.title}</h3>
                    <p className="pay">${c.occupation.wage.toFixed(2)} an hour <span>${c.raise.toFixed(2)} more</span></p>
                    <div className="bar" aria-hidden="true"><i style={{ width: `${c.overlap}%` }} /></div>
                    <p>You may already have {c.shared.length} of {c.occupation.skills.length} key skills: {c.shared.join(", ").toLowerCase()}.</p>
                    <p>To learn: {c.toLearn.join(", ").toLowerCase()}.</p>
                    <p className="fine">
                      {c.occupation.training}.{c.needsEducation && ` Often asks for: ${EDUCATION_LABEL[c.occupation.education].toLowerCase()}.`}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <HumanHelp profile={profile} />
        </div>
      </div>
    );
  }

  return (
    <form className="start" onSubmit={start}>
      <div className="say">
        <h1 ref={heading} tabIndex={-1}>What would help you get to work, or to better work?</h1>
        <label htmlFor="story" className="lead">Tell us what’s going on in your own words.</label>
        <textarea id="story" rows={4} maxLength={MAX_MESSAGE} value={text} onChange={(e) => setText(e.target.value)} aria-describedby="privacy" />
        <p id="privacy" className="fine">No account needed. This demo doesn’t save your message. AI may be used to read it, so leave out names and ID numbers.</p>
        <div className="examples">
          <p>Or try an example</p>
          {EXAMPLES.map((x) => <button type="button" key={x} onClick={() => setText(x)}>{x}</button>)}
        </div>
      </div>
      <fieldset className="choose">
        <legend>Prefer to choose from a list?</legend>
        {NEEDS.map((n) => (
          <label key={n} className="pick">
            <input type="checkbox" checked={profile.needs.includes(n)} onChange={() => toggle(n)} />
            {NEED_LABEL[n]}
          </label>
        ))}
      </fieldset>
      <div className="go">
        {error && <p role="alert" className="error">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? "Reading your message" : "Find my next steps"}</button>
        <button type="button" className="plain" onClick={() => setStage("urgent")}>I need help right now</button>
      </div>
    </form>
  );
}
