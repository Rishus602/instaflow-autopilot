# InstaFlow Free — 100% Free Self-Hosted Instagram Automation

A complete, zero-subscription Instagram automation suite built with Next.js and the **official Instagram Graph API** (free for Business & Creator accounts).

## Features (All $0/mo)
- **Auto-DM & Comment Replies (Free ManyChat Alternative)**: Keyword-triggered comment replies + automatic Private Reply DMs, plus DM auto-responders with `{{username}}` and `{{keyword}}` variables.
- **Built-in Webhook Simulator**: Test your comment & DM automation rules safely in Demo Mode before connecting Meta.
- **Post & Reel Scheduler**: Schedule Image, Carousel, and Reel posts with a local worker (`npm run worker`) or free GitHub Actions cron (`.github/workflows/scheduler.yml`).
- **Free AI Caption & Hashtag Studio**: Uses Google Gemini Free Tier (`GEMINI_API_KEY`) when provided, or the built-in zero-API-key generator.
- **Analytics Dashboard**: Account reach, impressions, profile views, engagement rate, and recent media performance.

## Quick Start (Local)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Everything works immediately in **Demo Mode**.

To run the local post-scheduling worker:
```bash
npm run worker
```

## Connecting Your Real Instagram Account (Free)
1. Convert your Instagram account to a free **Creator** or **Business** account and link it to a Facebook Page.
2. Create a free app at [Meta for Developers](https://developers.facebook.com/) and add the **Instagram** product.
3. Copy `.env.example` to `.env.local` (or enter credentials in the **Setup & Free Hosting** tab in the UI).
4. Point your Meta Webhook Callback URL to `https://your-domain.com/api/webhook/instagram`.
