-- The LinkedIn page's "Add Today's Count" and Tracking tab only ever wrote to
-- React useState - nothing was persisted to the database at all - so every
-- entry vanished on the next page load/day (no table existed to hold it).

create table if not exists linkedin_daily_stats (
  owner_id uuid not null references profiles (id) on delete cascade,
  date date not null,
  total integer not null default 0,
  accepted integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (owner_id, date)
);

alter table linkedin_daily_stats enable row level security;

create policy linkedin_daily_stats_all on linkedin_daily_stats for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create table if not exists linkedin_tracking (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles (id) on delete cascade,
  company_name text,
  person_name text,
  person_profile_url text,
  status text not null default 'no_response',
  created_at timestamptz not null default now()
);

alter table linkedin_tracking enable row level security;

create policy linkedin_tracking_all on linkedin_tracking for all
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
