-- RAiOSH Engineering & Consultancy – starting Postgres schema (not wired up yet).
-- The app currently runs on demo data in src/lib/data.ts.

create table services (
  id            text primary key,            -- 'topo', 'cadastral', ...
  code          text not null,               -- 'TP-02'
  name          text not null,
  unit          text not null check (unit in ('acres','hectares','km')),
  rate_inr      numeric(12,2) not null,      -- per unit
  mobilisation_inr numeric(12,2) not null
);

create table clients (
  id          bigserial primary key,
  name        text not null,
  phone       text not null,
  email       text,
  client_type text check (client_type in ('Govt / PSU','Developer','Landowner','EPC contractor'))
);

create table enquiries (
  id          bigserial primary key,
  client_id   bigint references clients(id),
  service_id  text references services(id),
  village     text, mandal text, survey_no text,
  lat         double precision, lng double precision,
  quantity    numeric(12,3), unit text,
  formats     text[],                         -- {PDF,DWG,KMZ,SHP}
  needed_by   date,
  estimate_inr numeric(12,2),
  notes       text,
  created_at  timestamptz default now()
);

create table crews (id text primary key, lead text, kit text);

create table jobs (
  id          bigserial primary key,
  enquiry_id  bigint references enquiries(id),
  stage       text not null default 'Enquiry'
              check (stage in ('Enquiry','Quote approved','Field survey','Processing','QC check','Delivered')),
  crew_id     text references crews(id),
  created_at  timestamptz default now()
);

create table job_activity (
  id bigserial primary key, job_id bigint references jobs(id),
  at timestamptz default now(), message text not null
);

create table survey_points (
  id bigserial primary key, job_id bigint references jobs(id),
  point_code text, easting numeric(12,3), northing numeric(12,3), rl numeric(9,3),
  remark text, captured_at timestamptz, synced_at timestamptz default now()
);

create table deliverables (
  id bigserial primary key, job_id bigint references jobs(id),
  name text, format text, version int, file_url text, updated_at timestamptz default now()
);

create table invoices (
  id bigserial primary key, job_id bigint references jobs(id),
  amount_inr numeric(12,2), status text check (status in ('Due','Advance paid','Paid')),
  issued_at date
);
