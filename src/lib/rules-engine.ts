import crypto from "node:crypto";
import type { AutomationRule, TriggerType } from "./types";

export interface RuleMatchResult {
  rule: AutomationRule;
  matchedKeyword: string;
}

/**
 * Finds the first enabled automation rule matching an incoming comment or DM.
 */
export function matchAutomationRule(
  rules: AutomationRule[],
  triggerType: TriggerType,
  text: string,
  postId?: string
): RuleMatchResult | null {
  const normalizedText = text.trim().toLowerCase();
  if (!normalizedText) return null;

  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.triggerType !== triggerType) continue;
    if (rule.postId && postId && rule.postId !== postId) continue;

    if (rule.matchMode === "any") {
      return { rule, matchedKeyword: normalizedText };
    }

    for (const rawKeyword of rule.keywords) {
      const keyword = rawKeyword.trim().toLowerCase();
      if (!keyword) continue;

      if (rule.matchMode === "exact" && normalizedText === keyword) {
        return { rule, matchedKeyword: keyword };
      }

      if (rule.matchMode === "contains") {
        // Match whole words or substrings cleanly
        if (normalizedText.includes(keyword)) {
          return { rule, matchedKeyword: keyword };
        }
      }
    }
  }

  return null;
}

/**
 * Replaces template placeholders like {{username}} and {{keyword}}.
 */
export function renderTemplate(
  template: string,
  vars: { username?: string; keyword?: string }
): string {
  return template
    .replace(/\{\{\s*username\s*\}\}/gi, vars.username || "there")
    .replace(/\{\{\s*keyword\s*\}\}/gi, vars.keyword || "");
}

/**
 * Verifies Meta X-Hub-Signature-256 header using HMAC-SHA256.
 */
export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null,
  appSecret: string
): boolean {
  if (!appSecret) return true; // Skip verification if no app secret is configured
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) return false;

  const expected = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex");
  const actual = signatureHeader.slice("sha256=".length);

  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}
