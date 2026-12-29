/**
 * Local free scheduler worker: polls /api/cron/publish every 60 seconds.
 * Run alongside `npm run dev` or `npm run start` via: npm run worker
 */
const BASE_URL = process.env.APP_URL || "http://localhost:3000";
const CRON_SECRET = process.env.CRON_SECRET || "";

async function tick() {
  try {
    const headers = CRON_SECRET ? { Authorization: `Bearer ${CRON_SECRET}` } : {};
    const res = await fetch(`${BASE_URL}/api/cron/publish`, { method: "POST", headers });
    const data = await res.json();
    if (data.processed > 0) {
      console.log(`[Scheduler] Processed ${data.processed} due post(s):`, data.results);
    }
  } catch (err) {
    console.error("[Scheduler] Poll failed:", err instanceof Error ? err.message : err);
  }
}

console.log(`[Scheduler] Polling ${BASE_URL}/api/cron/publish every 60s...`);
tick();
setInterval(tick, 60_000);
