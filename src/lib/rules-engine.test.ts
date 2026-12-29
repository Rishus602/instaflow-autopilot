import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  matchAutomationRule,
  renderTemplate,
  verifyMetaSignature,
} from "./rules-engine";
import type { AutomationRule } from "./types";

const sampleRules: AutomationRule[] = [
  {
    id: "r1",
    name: "Comment Link",
    enabled: true,
    triggerType: "comment",
    matchMode: "contains",
    keywords: ["link", "free"],
    dmMessage: "Hi {{username}}, here is {{keyword}}",
    triggerCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "r2",
    name: "Exact DM",
    enabled: true,
    triggerType: "dm",
    matchMode: "exact",
    keywords: ["pricing"],
    dmMessage: "It is 100% free!",
    triggerCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "r3",
    name: "Disabled Rule",
    enabled: false,
    triggerType: "comment",
    matchMode: "any",
    keywords: [],
    dmMessage: "Should not match",
    triggerCount: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

describe("rules-engine", () => {
  it("matches comment keyword with contains mode", () => {
    const res = matchAutomationRule(sampleRules, "comment", "Send me the LINK please!");
    expect(res?.rule.id).toBe("r1");
    expect(res?.matchedKeyword).toBe("link");
  });

  it("respects exact match mode for DMs", () => {
    expect(matchAutomationRule(sampleRules, "dm", "pricing")).not.toBeNull();
    expect(matchAutomationRule(sampleRules, "dm", "what is your pricing?")).toBeNull();
  });

  it("skips disabled rules", () => {
    expect(matchAutomationRule(sampleRules, "comment", "hello world")).toBeNull();
  });

  it("renders template variables safely", () => {
    expect(
      renderTemplate("Hey {{username}}, keyword: {{keyword}}", {
        username: "jane",
        keyword: "link",
      })
    ).toBe("Hey jane, keyword: link");
  });

  it("verifies Meta HMAC-SHA256 webhook signatures", () => {
    const body = '{"object":"instagram"}';
    const secret = "test_secret";
    const sig =
      "sha256=" + crypto.createHmac("sha256", secret).update(body).digest("hex");

    expect(verifyMetaSignature(body, sig, secret)).toBe(true);
    expect(verifyMetaSignature(body, "sha256=deadbeef", secret)).toBe(false);
  });
});
