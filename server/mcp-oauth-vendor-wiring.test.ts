import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const vendor = vi.hoisted(() => ({ issuer: "", calls: [] as string[] }));
vi.mock("./mcp-oauth-vendor.ts", () => ({
  vendorAuthorizationParams: (issuer: string) => {
    vendor.calls.push(issuer);
    return issuer === vendor.issuer ? { access_type: "offline", prompt: "consent" } : {};
  },
}));

import { McpOAuthManager } from "./mcp-oauth.ts";
import { startFakeHttpMcp, type FakeHttpMcp } from "./testing/fake-http-mcp-server.ts";
import { startFakeOAuth, type FakeOAuth } from "./testing/fake-oauth-server.ts";

let dir: string;
let oauth: FakeOAuth;
let mcp: FakeHttpMcp;
let manager: McpOAuthManager;

beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "mcp-oauth-vendor-"));
  vendor.calls = [];
  oauth = await startFakeOAuth();
  mcp = await startFakeHttpMcp({ acceptBearer: oauth.isValid, wwwAuthenticate: oauth.challenge });
  manager = new McpOAuthManager({ file: join(dir, "mcp-oauth.json") });
});
afterEach(async () => {
  manager.dispose();
  await mcp.close();
  await oauth.close();
  rmSync(dir, { recursive: true, force: true });
});

describe("authorization request parameters a vendor needs", () => {
  it("asks the discovered issuer's vendor parameters and puts them on the authorization link", async () => {
    vendor.issuer = oauth.issuer;
    const started = await manager.start("docs", mcp.url);
    expect(vendor.calls).toEqual([oauth.issuer]);
    const link = new URL(started.authorizationUrl!);
    expect(link.searchParams.get("access_type")).toBe("offline");
    expect(link.searchParams.get("prompt")).toBe("consent");
    expect(link.searchParams.get("code_challenge_method")).toBe("S256");
  });

  it("adds nothing when the issuer's vendor needs nothing", async () => {
    vendor.issuer = "https://accounts.google.com";
    const started = await manager.start("docs", mcp.url);
    const link = new URL(started.authorizationUrl!);
    expect(link.searchParams.has("access_type")).toBe(false);
    expect(link.searchParams.has("prompt")).toBe(false);
  });
});
