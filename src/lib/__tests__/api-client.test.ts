import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The module keeps refresh state, so load a fresh copy for every test.
async function load() {
  vi.resetModules();
  return (await import("../api-client")).api;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
const expired = () => json(401, { success: false, error: "You need to be logged in to do that.", code: "UNAUTHENTICATED" });
const okBody = (data: unknown) => json(200, { success: true, data });

describe("api client: silent session refresh", () => {
  beforeEach(() => vi.useRealTimers());
  afterEach(() => vi.unstubAllGlobals());

  it("refreshes an expired access token and replays the request once", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      calls.push(url);
      if (url === "/api/auth/refresh") return okBody({ refreshed: true });
      return calls.filter((c) => c === "/api/wallet").length === 1 ? expired() : okBody({ balance: 5 });
    }));
    const api = await load();
    await expect(api.get("/api/wallet")).resolves.toEqual({ balance: 5 });
    expect(calls).toEqual(["/api/wallet", "/api/auth/refresh", "/api/wallet"]);
  });

  it("throws the original 401 when the refresh cookie is gone too", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      url === "/api/auth/refresh" ? json(401, { success: false, error: "No active session.", code: "NO_SESSION" }) : expired()));
    const api = await load();
    await expect(api.get("/api/wallet")).rejects.toMatchObject({ statusCode: 401, code: "UNAUTHENTICATED" });
  });

  it("never refreshes for login (a wrong password must stay a 401)", async () => {
    const f = vi.fn(async () => json(401, { success: false, error: "Wrong password.", code: "UNAUTHENTICATED" }));
    vi.stubGlobal("fetch", f);
    const api = await load();
    await expect(api.post("/api/auth/login", { a: 1 })).rejects.toMatchObject({ statusCode: 401 });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("does not refresh for a 401 that isn't about the session", async () => {
    const f = vi.fn(async () => json(401, { success: false, error: "Incorrect current password.", code: "BAD_PASSWORD" }));
    vi.stubGlobal("fetch", f);
    const api = await load();
    await expect(api.post("/api/profile/password", {})).rejects.toMatchObject({ code: "BAD_PASSWORD" });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("shares one refresh between parallel requests", async () => {
    let refreshes = 0;
    const seen = new Set<string>();
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url === "/api/auth/refresh") { refreshes += 1; await new Promise((r) => setTimeout(r, 20)); return okBody({}); }
      if (!seen.has(url)) { seen.add(url); return expired(); }
      return okBody(url);
    }));
    const api = await load();
    const out = await Promise.all([api.get("/api/a"), api.get("/api/b"), api.get("/api/c")]);
    expect(out).toEqual(["/api/a", "/api/b", "/api/c"]);
    expect(refreshes).toBe(1);
  });

  it("does not retry forever if the replay is rejected again", async () => {
    const f = vi.fn(async (url: string) => (url === "/api/auth/refresh" ? okBody({}) : expired()));
    vi.stubGlobal("fetch", f);
    const api = await load();
    await expect(api.get("/api/wallet")).rejects.toMatchObject({ statusCode: 401 });
    expect(f).toHaveBeenCalledTimes(3); // request, refresh, one replay
  });
});
