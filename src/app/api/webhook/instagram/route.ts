import { NextRequest, NextResponse } from "next/server";
import { replyToComment, sendDirectMessage } from "@/lib/instagram-api";
import {
  matchAutomationRule,
  renderTemplate,
  verifyMetaSignature,
} from "@/lib/rules-engine";
import { appendLog, readDb, saveRule } from "@/lib/store";

/**
 * Meta Webhook Verification (GET)
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const { settings } = readDb();

  if (mode === "subscribe" && token === settings.verifyToken) {
    return new NextResponse(challenge || "", { status: 200 });
  }

  return NextResponse.json({ error: "Verification failed" }, { status: 403 });
}

interface WebhookPayload {
  object?: string;
  simulate?: boolean;
  entry?: Array<{
    id?: string;
    changes?: Array<{
      field?: string;
      value?: {
        id?: string;
        text?: string;
        from?: { id?: string; username?: string };
        media?: { id?: string };
      };
    }>;
    messaging?: Array<{
      sender?: { id?: string; username?: string };
      recipient?: { id?: string };
      message?: { mid?: string; text?: string; is_echo?: boolean };
    }>;
  }>;
}

/**
 * Meta Webhook Event Handler (POST) — handles live Meta webhooks AND UI simulation
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const db = readDb();
  const { settings } = db;

  let payload: WebhookPayload;
  try {
    payload = JSON.parse(rawBody) as WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Verify Meta HMAC signature for real webhook events
  if (!payload.simulate && settings.appSecret) {
    const signature = req.headers.get("x-hub-signature-256");
    if (!verifyMetaSignature(rawBody, signature, settings.appSecret)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  }

  const actionsTaken: string[] = [];

  for (const entry of payload.entry || []) {
    // 1. Handle Comment Events
    for (const change of entry.changes || []) {
      if (change.field !== "comments" || !change.value?.text) continue;

      const commentId = change.value.id || `sim_comment_${Date.now()}`;
      const text = change.value.text;
      const username = change.value.from?.username || "instagram_user";
      const postId = change.value.media?.id;

      // Avoid replying to our own account
      if (change.value.from?.id && change.value.from.id === settings.accountId) {
        continue;
      }

      const match = matchAutomationRule(db.rules, "comment", text, postId);
      if (!match) {
        appendLog({
          type: "webhook_received",
          username,
          message: `Comment "${text}" did not match any active rule`,
        });
        continue;
      }

      const { rule, matchedKeyword } = match;
      const dmText = renderTemplate(rule.dmMessage, {
        username,
        keyword: matchedKeyword,
      });
      const publicReplyText = rule.publicReply
        ? renderTemplate(rule.publicReply, { username, keyword: matchedKeyword })
        : null;

      if (payload.simulate || settings.demoMode || !settings.accessToken) {
        appendLog({
          type: "dm_sent",
          username,
          ruleName: rule.name,
          message: `[Simulated] Matched "${matchedKeyword}". ${
            publicReplyText ? `Public reply: "${publicReplyText}" | ` : ""
          }DM: "${dmText}"`,
        });
        actionsTaken.push(`Simulated comment+DM reply for @${username}`);
      } else {
        const creds = {
          accountId: settings.accountId,
          accessToken: settings.accessToken,
        };
        try {
          if (publicReplyText) {
            await replyToComment(creds, commentId, publicReplyText);
          }
          await sendDirectMessage(creds, { commentId }, dmText);
          appendLog({
            type: "dm_sent",
            username,
            ruleName: rule.name,
            message: `Replied to comment & sent DM to @${username} (keyword: "${matchedKeyword}")`,
          });
          actionsTaken.push(`Replied & DM'd @${username}`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Unknown Graph API error";
          appendLog({
            type: "error",
            username,
            ruleName: rule.name,
            message: `Failed comment automation: ${msg}`,
          });
        }
      }

      saveRule({ ...rule, triggerCount: rule.triggerCount + 1 });
    }

    // 2. Handle Direct Message Events
    for (const msgEvent of entry.messaging || []) {
      if (msgEvent.message?.is_echo || !msgEvent.message?.text) continue;

      const senderId = msgEvent.sender?.id || "sim_user";
      const username = msgEvent.sender?.username || senderId;
      const text = msgEvent.message.text;

      if (senderId === settings.accountId) continue;

      const match = matchAutomationRule(db.rules, "dm", text);
      if (!match) {
        appendLog({
          type: "webhook_received",
          username,
          message: `DM "${text}" did not match any active rule`,
        });
        continue;
      }

      const { rule, matchedKeyword } = match;
      const dmText = renderTemplate(rule.dmMessage, {
        username,
        keyword: matchedKeyword,
      });

      if (payload.simulate || settings.demoMode || !settings.accessToken) {
        appendLog({
          type: "dm_sent",
          username,
          ruleName: rule.name,
          message: `[Simulated] DM matched "${matchedKeyword}". Replied: "${dmText}"`,
        });
        actionsTaken.push(`Simulated DM reply for @${username}`);
      } else {
        const creds = {
          accountId: settings.accountId,
          accessToken: settings.accessToken,
        };
        try {
          await sendDirectMessage(creds, { userId: senderId }, dmText);
          appendLog({
            type: "dm_sent",
            username,
            ruleName: rule.name,
            message: `Sent auto-DM to @${username} (keyword: "${matchedKeyword}")`,
          });
          actionsTaken.push(`Sent DM to @${username}`);
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Unknown Graph API error";
          appendLog({
            type: "error",
            username,
            ruleName: rule.name,
            message: `Failed DM automation: ${msg}`,
          });
        }
      }

      saveRule({ ...rule, triggerCount: rule.triggerCount + 1 });
    }
  }

  return NextResponse.json({
    ok: true,
    actionsTaken,
  });
}
