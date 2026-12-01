import { describe, expect, it } from "vitest";

import { vendorAuthorizationParams } from "./mcp-oauth-vendor.ts";

describe("vendorAuthorizationParams", () => {
  it("asks Google for offline access and a fresh consent, with or without the trailing slash", () => {
    expect(vendorAuthorizationParams("https://accounts.google.com")).toEqual({ access_type: "offline", prompt: "consent" });
    expect(vendorAuthorizationParams("https://accounts.google.com/")).toEqual({ access_type: "offline", prompt: "consent" });
  });

  it("adds nothing for any other issuer, including look-alikes", () => {
    expect(vendorAuthorizationParams("https://login.microsoftonline.com/tenant/v2.0")).toEqual({});
    expect(vendorAuthorizationParams("https://accounts.google.com.evil.example")).toEqual({});
    expect(vendorAuthorizationParams("http://accounts.google.com")).toEqual({});
  });
});
