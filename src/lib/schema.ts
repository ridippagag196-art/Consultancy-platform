/**
 * Database schema. Applied automatically on first use (see db.ts) with
 * "if not exists", so it is safe to run on every cold start. To change a
 * table later, add an "alter table ... add column if not exists" line here.
 */
export const SCHEMA_SQL = `
create table if not exists crews (
  id          text primary key,
  lead        text not null default '',
  phone       text not null default '',
  kit         text not null default '',
  pin_hash    text,
  created_at  timestamptz not null default now()
);

create table if not exists jobs (
  id           serial primary key,
  ref          text unique,
  track_token  text not null unique,
  service_id   text not null,
  service_name text not null,
  client_name  text not null,
  phone        text not null,
  email        text not null default '',
  client_type  text not null default '',
  village      text not null default '',
  mandal       text not null default '',
  survey_no    text not null default '',
  lat          double precision,
  lng          double precision,
  quantity     numeric(12,3) not null,
  unit         text not null,
  formats      text[] not null default '{}',
  needed_by    date,
  notes        text not null default '',
  estimate_inr numeric(14,2) not null default 0,
  stage        text not null default 'Enquiry'
               check (stage in ('Enquiry','Quote approved','Field survey','Processing','QC check','Delivered')),
  crew_id      text references crews(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists activity (
  id       serial primary key,
  job_id   int not null references jobs(id) on delete cascade,
  at       timestamptz not null default now(),
  actor    text not null default 'office' check (actor in ('client','office','field')),
  message  text not null,
  public   boolean not null default true
);
create index if not exists activity_job on activity(job_id, at desc);

create table if not exists survey_points (
  id          serial primary key,
  job_id      int not null references jobs(id) on delete cascade,
  crew_id     text references crews(id) on delete set null,
  device_id   text not null unique,
  point_code  text not null,
  easting     numeric(14,3) not null,
  northing    numeric(14,3) not null,
  rl          numeric(10,3) not null,
  remark      text not null default '',
  captured_at timestamptz not null,
  synced_at   timestamptz not null default now()
);
create index if not exists points_job on survey_points(job_id);

create table if not exists invoices (
  id         serial primary key,
  job_id     int not null references jobs(id) on delete cascade,
  amount_inr numeric(14,2) not null check (amount_inr >= 0),
  status     text not null default 'Due' check (status in ('Due','Advance paid','Paid')),
  issued_at  date not null default current_date
);

create table if not exists sessions (
  token_hash text primary key,
  role       text not null check (role in ('admin','field')),
  crew_id    text references crews(id) on delete cascade,
  expires_at timestamptz not null
);

create table if not exists login_failures (
  id  serial primary key,
  key text not null,
  at  timestamptz not null default now()
);
create index if not exists login_failures_key on login_failures(key, at);
`;

/** Starting crews (names are placeholders; edit them in Admin → Field crews). */
export const SEED_SQL = `
insert into crews (id, lead, kit) values
  ('Crew A', '[SURVEYOR]', 'DGPS base + rover'),
  ('Crew B', '[SURVEYOR]', 'Total station'),
  ('Crew C', '[SURVEYOR]', 'ERT resistivity meter'),
  ('Drone team', '[PILOT]', 'UAV + GCP kit')
on conflict (id) do nothing;
delete from sessions where expires_at < now();
delete from login_failures where at < now() - interval '1 day';
`;
