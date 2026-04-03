-- Children table
create table children (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  pin text not null,
  profile_photo_url text,
  current_step int not null default 0,
  created_at timestamptz not null default now()
);

-- Submissions table
create table submissions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references children(id),
  step int not null,
  answer text,
  photo_url text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  unique (child_id, step)
);

-- Group progress (single row)
create table group_progress (
  id int primary key default 1,
  current_step int not null default 0
);

-- Enable realtime
alter publication supabase_realtime add table children;
alter publication supabase_realtime add table group_progress;

-- Storage bucket for photos
insert into storage.buckets (id, name, public) values ('photos', 'photos', true);

-- Allow public read access to photos
create policy "Public read access" on storage.objects for select using (bucket_id = 'photos');

-- Allow authenticated uploads (we use service role for uploads via API routes, so allow all inserts)
create policy "Allow uploads" on storage.objects for insert with check (bucket_id = 'photos');
