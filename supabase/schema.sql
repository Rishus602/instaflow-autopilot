-- Supabase Free Tier Schema for InstaFlow 24/7 Reels Autopilot
-- Run in Supabase SQL Editor or via supabase_mcp apply_migration

create table if not exists public.automation_rules (
  id text primary key,
  name text not null,
  enabled boolean not null default true,
  trigger_type text not null check (trigger_type in ('comment', 'dm')),
  match_mode text not null check (match_mode in ('contains', 'exact', 'any')),
  keywords text[] not null default '{}',
  public_reply text,
  dm_message text not null,
  post_id text,
  trigger_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.scheduled_reels (
  id text primary key,
  media_type text not null default 'REELS',
  media_url text not null,
  theme text,
  hook text,
  script text,
  video_search_query text,
  motion_style text,
  audio_vibe text,
  caption text not null,
  hashtags text[] not null default '{}',
  seo_score integer default 0,
  scheduled_for timestamptz not null,
  status text not null check (status in ('scheduled', 'published', 'failed', 'draft')),
  ig_media_id text,
  error text,
  likes_count integer default 0,
  comments_count integer default 0,
  reach_count integer default 0,
  optimized_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id text primary key,
  type text not null,
  username text,
  rule_name text,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.optimization_insights (
  id text primary key,
  winning_theme text not null,
  avg_engagement numeric not null default 0,
  posts_updated integer not null default 0,
  summary text not null,
  created_at timestamptz not null default now()
);

-- Public storage bucket for rendered 9:16 motion MP4 Reels (1GB Free on Supabase)
insert into storage.buckets (id, name, public)
values ('reels', 'reels', true)
on conflict (id) do nothing;
