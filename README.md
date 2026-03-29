# JINJA MAPS

JINJA MAPS is a production-ready MVP web app for mapping businesses in Jinja, Uganda using OpenStreetMap with React Leaflet and Supabase.

## Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- React Leaflet + Leaflet
- Supabase

## 1) Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

3. Add your values:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

4. Start development server:

```bash
npm run dev
```

Open http://localhost:3000.

---

## 2) Supabase Setup

In your Supabase SQL editor, run the following schema and policies.

```sql
create extension if not exists "pgcrypto";

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  phone text,
  address text,
  latitude double precision not null,
  longitude double precision not null,
  status text not null check (status in ('approved', 'pending', 'rejected')),
  source_type text not null check (source_type in ('admin', 'user')),
  created_at timestamptz not null default now()
);

alter table public.companies enable row level security;

-- Public can read approved places
create policy "Public read approved companies"
on public.companies
for select
using (status = 'approved');

-- Authenticated users (admin panel users) can read all
create policy "Authenticated read all companies"
on public.companies
for select
to authenticated
using (true);

-- Public can submit pending user places
create policy "Public insert pending user companies"
on public.companies
for insert
with check (status = 'pending' and source_type = 'user');

-- Authenticated users can create/update/delete for admin workflows
create policy "Authenticated insert companies"
on public.companies
for insert
to authenticated
with check (true);

create policy "Authenticated update companies"
on public.companies
for update
to authenticated
using (true)
with check (true);

create policy "Authenticated delete companies"
on public.companies
for delete
to authenticated
using (true);
```

### Admin Authentication

1. Go to **Supabase → Authentication → Users**.
2. Create an admin user with email and password.
3. Login at `/admin/login`.

---

## 3) Routes and Features

- `/`
  - Full-screen sidebar + map layout
  - OpenStreetMap via React Leaflet
  - Markers for approved companies only
  - Search by company name
  - Filter by category
  - Sidebar company list (click to center map)
  - User submission form with **Add Place** (`pending`, `user`)

- `/admin/login`
  - Supabase email/password login

- `/admin`
  - Protected route via middleware session check
  - CRUD for all companies
  - Admin-created entries saved as (`approved`, `admin`)
  - Moderation queue for pending submissions (Approve/Reject)

---

## 4) Production Notes

- Ensure your Supabase project has RLS enabled as shown above.
- Deploy on Vercel or any Node-compatible hosting for Next.js.
- Set environment variables in the deployment environment.
