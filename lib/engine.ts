import { NEED_LABEL, OCCUPATIONS } from "./data";
import type { Education, Need, Occupation, Profile, Provider } from "./types";

// Everything here is ordinary code over data. No AI is involved, so the same
// answers always give the same plan and every reason can be traced.

export const STALE_DAYS = 90;

/** Stabilizing needs first, then what makes work possible, then the career steps. */
const ORDER: Need[] = [
  "housing", "utilities", "food", "childcare", "transport", "coaching", "training", "job",
];

export type Stage = "Steady first" | "Make work possible" | "Move forward";

export function stageOf(need: Need): Stage {
  if (need === "housing" || need === "utilities" || need === "food") return "Steady first";
  if (need === "childcare" || need === "transport") return "Make work possible";
  return "Move forward";
}

export type Step = { provider: Provider; stage: Stage; reasons: string[]; stale: boolean };

export function daysSince(iso: string, now = new Date()): number {
  return Math.floor((now.getTime() - new Date(`${iso}T00:00:00Z`).getTime()) / 86_400_000);
}

export function isStale(p: Provider, now = new Date()): boolean {
  return Boolean(p.flag) || daysSince(p.checked, now) > STALE_DAYS;
}

export function buildPlan(profile: Profile, directory: Provider[], now = new Date()): Step[] {
  const needs = new Set<Need>(profile.needs);
  const impliedCoaching = needs.has("job") && !needs.has("coaching");
  if (impliedCoaching) needs.add("coaching");

  const steps: Step[] = [];
  for (const need of ORDER) {
    if (!needs.has(need)) continue;
    const options = directory
      .filter((p) => p.need === need && (!profile.age || p.ages.includes(profile.age)))
      .map((p) => ({ p, score: score(p, profile, now) }))
      .sort((a, b) => b.score - a.score || a.p.name.localeCompare(b.p.name));
    const best = options[0]?.p;
    if (!best) continue;

    const reasons = [
      need === "coaching" && impliedCoaching
        ? "You want a job, and a coach can help you prepare before you apply."
        : `You asked for: ${NEED_LABEL[need].toLowerCase()}.`,
    ];
    if (profile.evenings && best.evenings) reasons.push("It has evening or weekend hours.");
    if (profile.age && profile.age !== "25plus" && !best.ages.includes("25plus")) {
      reasons.push("It is made for people your age.");
    }
    const stage = stageOf(need);
    if (stage !== "Move forward" && (needs.has("job") || needs.has("training"))) {
      reasons.push(
        stage === "Steady first"
          ? "It comes early because it is easier to look for work when this is settled."
          : "It comes before job steps because you will need it in place to start.",
      );
    }
    steps.push({ provider: best, stage, reasons, stale: isStale(best, now) });
  }
  return steps;
}

function score(p: Provider, profile: Profile, now: Date): number {
  let s = 0;
  if (profile.evenings && p.evenings) s += 4;
  if (profile.age && profile.age !== "25plus" && !p.ages.includes("25plus")) s += 3;
  // Age unknown: prefer a service open to everyone over one for young people.
  if (!profile.age && !p.ages.includes("25plus")) s -= 5;
  if (!isStale(p, now)) s += 2;
  return s;
}

/** Needs the person has that no provider in the directory can meet. */
export function unmetNeeds(profile: Profile, directory: Provider[]): Need[] {
  return profile.needs.filter(
    (n) => !directory.some((p) => p.need === n && (!profile.age || p.ages.includes(profile.age))),
  );
}

const LEVEL: Record<Education, number> = { none: 0, hs: 1, some: 2, degree: 3 };

export type CareerMatch = {
  occupation: Occupation;
  overlap: number;
  shared: string[];
  toLearn: string[];
  raise: number;
  needsEducation: boolean;
};

export function careerSteps(profile: Profile, limit = 3): CareerMatch[] {
  const from = OCCUPATIONS.find((o) => o.id === profile.work);
  if (!from) return [];
  const level = LEVEL[profile.education ?? "hs"];
  return OCCUPATIONS.filter((o) => o.id !== from.id && o.wage > from.wage)
    .filter((o) => LEVEL[o.education] <= level + 1)
    .map((o) => {
      const shared = o.skills.filter((s) => from.skills.includes(s));
      return {
        occupation: o,
        overlap: Math.round((shared.length / o.skills.length) * 100),
        shared,
        toLearn: o.skills.filter((s) => !from.skills.includes(s)),
        raise: o.wage - from.wage,
        needsEducation: LEVEL[o.education] > level,
      };
    })
    .filter((m) => m.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap || b.raise - a.raise)
    .slice(0, limit);
}
