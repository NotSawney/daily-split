-- daily-split schema
-- Run this in your Supabase SQL editor

create table if not exists questions (
  id uuid primary key default gen_random_uuid(),
  question_text text not null,
  option_a text not null,
  option_b text not null,
  scheduled_date date not null unique,
  created_at timestamptz default now()
);

create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  question_id uuid references questions(id) on delete cascade,
  choice text not null check (choice in ('A', 'B')),
  prediction text not null check (prediction in ('A', 'B')),
  anonymous_id text not null,
  created_at timestamptz default now(),
  unique(question_id, anonymous_id)
);

-- Index for fast date lookups
create index if not exists questions_date_idx on questions(scheduled_date);
create index if not exists votes_question_idx on votes(question_id);

-- Enable Row Level Security
alter table questions enable row level security;
alter table votes enable row level security;

-- Questions: public read, no public write
create policy "questions_public_read" on questions
  for select using (true);

-- Votes: anyone can insert their own, read all
create policy "votes_public_read" on votes
  for select using (true);

create policy "votes_public_insert" on votes
  for insert with check (true);

-- Seed a sample question (update the date to today or tomorrow)
insert into questions (question_text, option_a, option_b, scheduled_date)
values (
  'Is a hot dog a sandwich?',
  'Yes, obviously',
  'No, it''s its own thing',
  current_date
) on conflict (scheduled_date) do nothing;
