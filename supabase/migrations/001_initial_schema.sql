-- ============================================================
-- PIXELSAV – Schema inicial
-- ============================================================

-- Extensões
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  role        text not null default 'seller' check (role in ('admin','seller')),
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- auto-cria profile ao registrar usuário
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- CONTACTS
-- ============================================================
create table if not exists public.contacts (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  phone       text,
  email       text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- COMPANIES
-- ============================================================
create table if not exists public.companies (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  cnpj        text,
  email       text,
  phone       text,
  address     text,
  website     text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- CUSTOMERS
-- ============================================================
create table if not exists public.customers (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  phone       text,
  whatsapp    text,
  email       text,
  company_id  uuid references public.companies(id) on delete set null,
  notes       text,
  status      text not null default 'active' check (status in ('active','inactive')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- CHATS
-- ============================================================
create table if not exists public.chats (
  id            uuid primary key default uuid_generate_v4(),
  client_name   text,
  client_phone  text,
  client_email  text,
  seller_id     uuid references auth.users(id) on delete set null,
  customer_id   uuid references public.customers(id) on delete set null,
  contact_id    uuid references public.contacts(id) on delete set null,
  label         text not null default 'pendente',
  status        text not null default 'active' check (status in ('active','archived')),
  last_message  text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists chats_seller_id_idx  on public.chats(seller_id);
create index if not exists chats_status_idx     on public.chats(status);
create index if not exists chats_updated_at_idx on public.chats(updated_at desc);

-- ============================================================
-- MESSAGES
-- ============================================================
create table if not exists public.messages (
  id              uuid primary key default uuid_generate_v4(),
  chat_id         uuid not null references public.chats(id) on delete cascade,
  content         text,
  sender          text not null default 'agent' check (sender in ('agent','client','bot')),
  message_type    text not null default 'text',
  attachment_url  text,
  attachment_name text,
  product_id      uuid,
  read_at         timestamptz,
  created_at      timestamptz not null default now()
);

create index if not exists messages_chat_id_idx    on public.messages(chat_id);
create index if not exists messages_created_at_idx on public.messages(created_at);

-- atualiza last_message e updated_at no chat ao inserir mensagem
create or replace function public.update_chat_last_message()
returns trigger language plpgsql as $$
begin
  update public.chats
  set last_message = new.content,
      updated_at   = now()
  where id = new.chat_id;
  return new;
end;
$$;

drop trigger if exists on_message_inserted on public.messages;
create trigger on_message_inserted
  after insert on public.messages
  for each row execute procedure public.update_chat_last_message();

-- ============================================================
-- PRODUCTS
-- ============================================================
create table if not exists public.products (
  id             uuid primary key default uuid_generate_v4(),
  name           text not null,
  description    text,
  price          numeric(12,2) not null default 0,
  original_price numeric(12,2),
  image_url      text,
  category       text,
  sku            text,
  stock          integer,
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ============================================================
-- PIPELINE
-- ============================================================
create table if not exists public.pipeline_stages (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  color       text not null default '#6b7280',
  order_index integer not null default 0,
  created_at  timestamptz not null default now()
);

insert into public.pipeline_stages (name, color, order_index) values
  ('Prospecção',    '#6366f1', 0),
  ('Qualificação',  '#f59e0b', 1),
  ('Proposta',      '#3b82f6', 2),
  ('Negociação',    '#8b5cf6', 3),
  ('Fechado',       '#10b981', 4)
on conflict do nothing;

create table if not exists public.deals (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  customer_id uuid references public.customers(id) on delete set null,
  stage_id    uuid references public.pipeline_stages(id) on delete set null,
  seller_id   uuid references auth.users(id) on delete set null,
  value       numeric(12,2) not null default 0,
  notes       text,
  closed_at   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- PROPOSALS
-- ============================================================
create table if not exists public.proposals (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  customer_id uuid references public.customers(id) on delete set null,
  seller_id   uuid references auth.users(id) on delete set null,
  status      text not null default 'draft' check (status in ('draft','sent','accepted','rejected','converted')),
  total       numeric(12,2) not null default 0,
  notes       text,
  valid_until date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.proposal_items (
  id          uuid primary key default uuid_generate_v4(),
  proposal_id uuid not null references public.proposals(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  quantity    integer not null default 1,
  unit_price  numeric(12,2) not null default 0,
  total       numeric(12,2) not null default 0,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- ORDERS
-- ============================================================
create table if not exists public.orders (
  id          uuid primary key default uuid_generate_v4(),
  proposal_id uuid references public.proposals(id) on delete set null,
  customer_id uuid references public.customers(id) on delete set null,
  seller_id   uuid references auth.users(id) on delete set null,
  status      text not null default 'pending' check (status in ('pending','processing','shipped','delivered','cancelled')),
  total       numeric(12,2) not null default 0,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.order_items (
  id          uuid primary key default uuid_generate_v4(),
  order_id    uuid not null references public.orders(id) on delete cascade,
  product_id  uuid references public.products(id) on delete set null,
  name        text not null,
  quantity    integer not null default 1,
  unit_price  numeric(12,2) not null default 0,
  total       numeric(12,2) not null default 0,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- SUPPLIERS
-- ============================================================
create table if not exists public.suppliers (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  cnpj         text,
  email        text,
  phone        text,
  contact_name text,
  notes        text,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ============================================================
-- QUOTATIONS
-- ============================================================
create table if not exists public.quotations (
  id          uuid primary key default uuid_generate_v4(),
  title       text not null,
  supplier_id uuid references public.suppliers(id) on delete set null,
  status      text not null default 'draft' check (status in ('draft','sent','received','approved','rejected')),
  total       numeric(12,2) not null default 0,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.quotation_items (
  id           uuid primary key default uuid_generate_v4(),
  quotation_id uuid not null references public.quotations(id) on delete cascade,
  product_id   uuid references public.products(id) on delete set null,
  name         text not null,
  quantity     integer not null default 1,
  unit_price   numeric(12,2) not null default 0,
  total        numeric(12,2) not null default 0,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- RPC: find_customer_by_phone
-- ============================================================
create or replace function public.find_customer_by_phone(_phone text)
returns uuid language plpgsql security definer as $$
declare
  _id uuid;
  _normalized text := regexp_replace(_phone, '\D', '', 'g');
begin
  select id into _id
  from public.customers
  where regexp_replace(coalesce(whatsapp, phone, ''), '\D', '', 'g') = _normalized
  limit 1;
  return _id;
end;
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles         enable row level security;
alter table public.chats            enable row level security;
alter table public.messages         enable row level security;
alter table public.contacts         enable row level security;
alter table public.companies        enable row level security;
alter table public.customers        enable row level security;
alter table public.products         enable row level security;
alter table public.pipeline_stages  enable row level security;
alter table public.deals            enable row level security;
alter table public.proposals        enable row level security;
alter table public.proposal_items   enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.suppliers        enable row level security;
alter table public.quotations       enable row level security;
alter table public.quotation_items  enable row level security;

-- helper: é admin?
create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- PROFILES
create policy "profiles: usuario ve o proprio" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles: usuario atualiza o proprio" on public.profiles
  for update using (id = auth.uid());

-- CHATS
create policy "chats: admin ve tudo" on public.chats
  for all using (public.is_admin());
create policy "chats: seller ve os seus" on public.chats
  for all using (seller_id = auth.uid());

-- MESSAGES
create policy "messages: admin ve tudo" on public.messages
  for all using (public.is_admin());
create policy "messages: seller ve as suas" on public.messages
  for all using (
    exists (select 1 from public.chats c where c.id = chat_id and c.seller_id = auth.uid())
  );

-- tabelas abertas para autenticados (ajuste conforme necessário)
create policy "contacts: autenticado" on public.contacts
  for all using (auth.uid() is not null);
create policy "companies: autenticado" on public.companies
  for all using (auth.uid() is not null);
create policy "customers: autenticado" on public.customers
  for all using (auth.uid() is not null);
create policy "products: autenticado" on public.products
  for all using (auth.uid() is not null);
create policy "pipeline_stages: autenticado" on public.pipeline_stages
  for select using (auth.uid() is not null);
create policy "deals: autenticado" on public.deals
  for all using (auth.uid() is not null);
create policy "proposals: autenticado" on public.proposals
  for all using (auth.uid() is not null);
create policy "proposal_items: autenticado" on public.proposal_items
  for all using (auth.uid() is not null);
create policy "orders: autenticado" on public.orders
  for all using (auth.uid() is not null);
create policy "order_items: autenticado" on public.order_items
  for all using (auth.uid() is not null);
create policy "suppliers: autenticado" on public.suppliers
  for all using (auth.uid() is not null);
create policy "quotations: autenticado" on public.quotations
  for all using (auth.uid() is not null);
create policy "quotation_items: autenticado" on public.quotation_items
  for all using (auth.uid() is not null);
