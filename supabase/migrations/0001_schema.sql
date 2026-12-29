-- EstateX database. Run once in the Supabase SQL editor, then run seed.sql.

create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create table public.properties (
  id text primary key check (id ~ '^[a-z0-9_-]{1,80}$'),
  title text not null check (char_length(title) between 3 and 120),
  city text not null,
  country text not null,
  type text not null check (type in ('Villa', 'House', 'Apartment', 'Lodge')),
  listing text not null check (listing in ('sale', 'rent')),
  price integer not null check (price > 0),
  beds smallint not null check (beds between 0 and 50),
  baths smallint not null check (baths between 0 and 50),
  area_sqm integer not null check (area_sqm > 0),
  year_built smallint not null,
  images text[] not null default '{}',
  summary text not null,
  description text not null default '',
  features text[] not null default '{}',
  status text not null default 'Available' check (status in ('Available', 'Under offer', 'Sold')),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);
create index properties_listing_price on public.properties (listing, price);

create table public.enquiries (
  id text primary key,
  property_id text not null,          -- kept as text so the inbox survives a deleted listing
  property_title text not null,
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 30),
  visit_date date,
  message text not null check (char_length(message) between 10 and 4000),
  status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
  created_at timestamptz not null default now()
);
create index enquiries_newest on public.enquiries (created_at desc);

-- Who counts as staff. Security definer lets policies read the staff table
-- without exposing it to visitors.
create function public.is_staff() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.staff where user_id = (select auth.uid())) $$;

alter table public.staff enable row level security;       -- no policies: unreachable through the API
alter table public.properties enable row level security;
alter table public.enquiries enable row level security;

create policy "Anyone can view properties" on public.properties for select using (true);
create policy "Staff add properties" on public.properties for insert to authenticated with check (public.is_staff());
create policy "Staff edit properties" on public.properties for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff delete properties" on public.properties for delete to authenticated using (public.is_staff());

create policy "Visitors send new enquiries" on public.enquiries for insert to anon, authenticated with check (status = 'New');
create policy "Staff read enquiries" on public.enquiries for select to authenticated using (public.is_staff());
create policy "Staff edit enquiries" on public.enquiries for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "Staff delete enquiries" on public.enquiries for delete to authenticated using (public.is_staff());

grant select on public.properties to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant insert, update, delete on public.properties to authenticated;
grant select, update, delete on public.enquiries to authenticated;
grant execute on function public.is_staff() to anon, authenticated;
