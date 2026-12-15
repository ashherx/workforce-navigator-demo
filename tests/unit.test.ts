import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "../app/api/understand/route";
import { seedDirectory } from "../lib/data";
import { buildPlan, careerSteps, isStale, unmetNeeds } from "../lib/engine";
import { cleanProfile, isUrgent, readWithRules } from "../lib/understand";

const directory = seedDirectory();

describe("plan", () => {
  it("puts stabilizing needs before job steps", () => {
    const plan = buildPlan({ needs: ["job", "transport", "housing"] }, directory);
    expect(plan.map((s) => s.provider.need)).toEqual(["housing", "transport", "coaching", "job"]);
  });
  it("never sends someone under 18 to an adult-only service", () => {
    const plan = buildPlan({ needs: ["job", "coaching", "training", "housing", "childcare"], age: "under18" }, directory);
    expect(plan.length).toBeGreaterThan(0);
    expect(plan.every((s) => s.provider.ages.includes("under18"))).toBe(true);
  });
  it("prefers evening services when asked", () => {
    const [step] = buildPlan({ needs: ["childcare"], evenings: true }, directory);
    expect(step.provider.evenings).toBe(true);
    expect(step.stale).toBe(true);
  });
  it("does not assume someone is young when they skip the age question", () => {
    const [step] = buildPlan({ needs: ["coaching"], evenings: true }, directory);
    expect(step.provider.ages).toContain("25plus");
  });
  it("reports needs it cannot meet", () => {
    expect(unmetNeeds({ needs: ["utilities"], age: "under18" }, directory)).toEqual(["utilities"]);
  });
  it("flags old and changed records", () => {
    expect(directory.filter((p) => isStale(p)).map((p) => p.id)).toEqual(["p6", "p11"]);
  });
});

describe("careers", () => {
  it("only suggests better-paid work with shared skills", () => {
    const result = careerSteps({ needs: ["job"], work: "cashier", education: "hs" });
    expect(result).toHaveLength(3);
    expect(result.every((c) => c.raise > 0 && c.overlap > 0)).toBe(true);
    expect(result[0].occupation.id).toBe("teller");
  });
  it("returns nothing when the current job is unknown", () => {
    expect(careerSteps({ needs: ["job"] })).toEqual([]);
  });
});

describe("understanding", () => {
  it("reads a typical message", () => {
    expect(readWithRules("I work nights in a warehouse and need childcare so I can train for something better"))
      .toMatchObject({ work: "warehouse", evenings: true, needs: expect.arrayContaining(["childcare", "training", "job"]) });
  });
  it("reads an age", () => expect(readWithRules("I'm 17 and want a job").age).toBe("under18"));
  it("spots urgent messages", () => {
    expect(isUrgent("I want to kill myself")).toBe(true);
    expect(isUrgent("My husband hits me")).toBe(true);
    expect(isUrgent("He is going to hurt me")).toBe(true);
    expect(isUrgent("This job search is killing me")).toBe(false);
  });
  it("drops anything a model invents", () => {
    expect(cleanProfile({ needs: ["job", "yacht"], work: "astronaut", age: "99", admin: true })).toEqual({ needs: ["job"] });
  });
});

describe("API", () => {
  const post = (body: unknown, ip = "1.1.1.1") =>
    POST(new Request("http://x/api", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) }));
  afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

  it("rejects empty and oversized messages", async () => {
    expect((await post({ text: "" })).status).toBe(400);
    expect((await post({ text: "a".repeat(601) })).status).toBe(400);
  });
  it("never calls the model for an urgent message", async () => {
    const fetchMock = vi.fn();
    vi.stubEnv("AI_API_KEY", "x"); vi.stubEnv("AI_MODEL", "m"); vi.stubGlobal("fetch", fetchMock);
    expect((await (await post({ text: "I want to end my life" })).json()).urgent).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("uses valid model output, and falls back to rules when the model fails", async () => {
    vi.stubEnv("AI_API_KEY", "x"); vi.stubEnv("AI_MODEL", "m");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ choices: [{ message: { content: '{"needs":["food","x"]}' } }] })));
    expect(await (await post({ text: "need groceries" })).json()).toEqual({ urgent: false, mode: "ai", profile: { needs: ["food"] } });
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => new Response("", { status: 500 })));
    expect(await (await post({ text: "need groceries" })).json()).toMatchObject({ mode: "rules", profile: { needs: ["food"] } });
  });
  it("limits repeated requests", async () => {
    let last = 200;
    for (let i = 0; i < 21; i++) last = (await post({ text: "job" }, "9.9.9.9")).status;
    expect(last).toBe(429);
  });
});
