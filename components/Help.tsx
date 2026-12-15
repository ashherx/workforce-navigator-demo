"use client";
import { useState } from "react";
import { AGE_LABEL, NEED_LABEL } from "@/lib/data";
import type { Profile } from "@/lib/types";

export function UrgentHelp({ headingRef, onBack }: { headingRef: React.Ref<HTMLHeadingElement>; onBack: () => void }) {
  return (
    <section className="narrow urgent">
      <h1 ref={headingRef} tabIndex={-1}>Talk to a person now</h1>
      <p className="lead">If you or someone else may be in danger, use one of these real US numbers.</p>
      <ul>
        <li><a href="tel:911">Call 911</a> Immediate danger or a medical emergency</li>
        <li><a href="tel:988">Call or text 988</a> Thoughts of suicide, or emotional crisis</li>
        <li><a href="tel:18007997233">Call 1-800-799-7233</a> National Domestic Violence Hotline</li>
        <li><a href="tel:211">Call 211</a> Shelter, food and other local help</li>
      </ul>
      <button className="plain" onClick={onBack}>Go back to the navigator</button>
    </section>
  );
}

export function HumanHelp({ profile }: { profile: Profile }) {
  const [agreed, setAgreed] = useState(false);
  const [sent, setSent] = useState(false);

  if (profile.age === "under18") {
    return (
      <section className="human">
        <h2>Want to talk to a person?</h2>
        <p>Because you’re under 18, we don’t collect or share your details here. Call the sample youth line at <a href="tel:704-555-0109">704-555-0109</a>, or ask a school counselor to call with you.</p>
      </section>
    );
  }
  return (
    <section className="human">
      <h2>Want to talk to a person?</h2>
      {sent ? (
        <p role="status"><strong>This is where a coach would get your request.</strong> Because this is a demo, nothing was sent.</p>
      ) : (
        <>
          <p>A coach would see only this:</p>
          <ul>
            <li>What you need: {profile.needs.map((n) => NEED_LABEL[n].toLowerCase()).join(", ")}</li>
            {profile.age && <li>Your age group: {AGE_LABEL[profile.age].toLowerCase()}</li>}
          </ul>
          <label className="pick solo">
            <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            I agree to share this with a coach
          </label>
          <button className="secondary" disabled={!agreed} onClick={() => setSent(true)}>Ask for a coach</button>
        </>
      )}
    </section>
  );
}
