import { OCCUPATIONS } from "./data";
import { AGES, EDUCATION, NEEDS, type Age, type Education, type Need, type Profile } from "./types";

export const MAX_MESSAGE = 600;

export type Understanding = { urgent: boolean; profile: Profile; mode: "rules" | "ai" };

const URGENT = [
  /\b(kill|hurt|harm)(ing)? myself\b/i,
  /\b(hurts|hurting|((going|trying|wants|threaten\w*) to (kill|hurt))) me\b/i,
  /\bsuicid/i,
  /\b(want|wanna|going) to die\b|\bend my life\b/i,
  /\b(he|she|they|partner|husband|wife|boyfriend|girlfriend)\b.{0,30}\b(hit|hits|hitting|beat|beats|threaten\w*|abus\w*)\b/i,
  /\b(being abused|domestic violence|not safe at home|unsafe at home|in danger)\b/i,
];

/** Runs before anything else and never depends on AI. */
export const isUrgent = (text: string) => URGENT.some((r) => r.test(text));

const NEED_WORDS: Record<Need, RegExp> = {
  housing: /\b(evict\w*|homeless|shelter|rent|housing|couch|place to (live|stay)|sleeping in my car)\b/i,
  utilities: /\b(utilit\w*|electric\w*|power bill|water bill|gas bill|light bill|shut ?off|past.due bill)\b/i,
  food: /\b(food|hungry|groceries|pantry|meals)\b/i,
  childcare: /\b(child ?care|day ?care|babysit\w*|kids?|child|children|toddler|baby|son|daughter)\b/i,
  transport: /\b(bus|ride|rides|transport\w*|no car|car (broke|died)|get to work|commute)\b/i,
  coaching: /\b(resume|cv|interview\w*|career coach|coach\w*)\b/i,
  training: /\b(train(ing)?|certificat\w*|course|class(es)?|learn|school|ged|skills?)\b/i,
  job: /\b(job|jobs|work|hiring|career|employ\w*|laid off|better pay|pays? more)\b/i,
};

const WORK_WORDS: [string, RegExp][] = [
  ["cashier", /\b(cashier|retail|grocery store|store clerk|checkout)\b/i],
  ["food", /\b(restaurant|server|waiter|waitress|fast food|cook|kitchen|barista)\b/i],
  ["warehouse", /\b(warehouse|packer|picker|stocker|loading dock)\b/i],
  ["driver", /\b(delivery driver|driver|courier)\b/i],
  ["aide", /\b(home health|caregiver|care aide|nursing home)\b/i],
  ["teller", /\b(bank teller|teller)\b/i],
  ["support", /\b(call center|customer support|customer service rep\w*)\b/i],
];

export function readWithRules(text: string): Profile {
  const profile: Profile = { needs: NEEDS.filter((n) => NEED_WORDS[n].test(text)) };
  const work = WORK_WORDS.find(([, r]) => r.test(text))?.[0];
  if (work) profile.work = work;
  if (/\b(evenings?|nights?|weekends?|second shift|third shift)\b/i.test(text)) profile.evenings = true;
  const age = text.match(/\b(?:i am|i'm|im|age)\s+(\d{2})\b/i);
  if (age) {
    const n = Number(age[1]);
    profile.age = n < 18 ? "under18" : n < 25 ? "18to24" : "25plus";
  }
  return profile;
}

/** Keeps only values this app already knows, whatever the model returned. */
export function cleanProfile(raw: unknown): Profile {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const list = Array.isArray(r.needs) ? r.needs : [];
  const profile: Profile = { needs: NEEDS.filter((n) => list.includes(n)) };
  if (AGES.includes(r.age as Age)) profile.age = r.age as Age;
  if (EDUCATION.includes(r.education as Education)) profile.education = r.education as Education;
  if (OCCUPATIONS.some((o) => o.id === r.work)) profile.work = r.work as string;
  if (r.evenings === true) profile.evenings = true;
  return profile;
}

export function mergeProfiles(a: Profile, b: Profile): Profile {
  return { ...a, ...b, needs: NEEDS.filter((n) => a.needs.includes(n) || b.needs.includes(n)) };
}
