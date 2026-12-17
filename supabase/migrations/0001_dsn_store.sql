-- DSN Dental Supply Norte · tienda, cotizaciones y administración
-- Todo el acceso público pasa por funciones validadas; las tablas tienen RLS.

create extension if not exists pgcrypto with schema extensions;

-- ───────── Tablas ─────────
create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.prices (
  ref_key text primary key,              -- producto o producto:variante
  price_mxn numeric(12,2) check (price_mxn is null or price_mxn >= 0),
  available boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.product_flags (
  product_id text primary key,
  featured boolean,
  archived boolean not null default false,
  editorial_status text not null default 'publicado' check (editorial_status in ('publicado','en_revision','borrador')),
  updated_at timestamptz not null default now()
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  folio text unique not null,
  kind text not null check (kind in ('cotizacion','pedido')),
  status text not null,
  access_key text not null default encode(extensions.gen_random_bytes(16),'hex'),
  idempotency_key text unique not null,
  customer jsonb not null,
  items jsonb not null,
  total_mxn numeric(12,2),
  payment jsonb not null default '{}'::jsonb,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists requests_created_idx on public.requests(created_at desc);

create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor text,
  action text not null,
  detail jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  email text primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.app_secrets (
  name text primary key,
  value text not null
);

-- ───────── RLS ─────────
alter table public.settings enable row level security;
alter table public.prices enable row level security;
alter table public.product_flags enable row level security;
alter table public.requests enable row level security;
alter table public.audit_log enable row level security;
alter table public.admins enable row level security;
alter table public.app_secrets enable row level security;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select auth.role() = 'authenticated' and exists (
    select 1 from public.admins a where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email','')));
$$;

-- lectura pública: ajustes públicos, precios y banderas
drop policy if exists settings_public_read on public.settings;
create policy settings_public_read on public.settings for select using (key = 'public' or public.is_admin());
drop policy if exists prices_public_read on public.prices;
create policy prices_public_read on public.prices for select using (true);
drop policy if exists flags_public_read on public.product_flags;
create policy flags_public_read on public.product_flags for select using (true);

-- escritura solo administradores
drop policy if exists settings_admin_write on public.settings;
create policy settings_admin_write on public.settings for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists prices_admin_write on public.prices;
create policy prices_admin_write on public.prices for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists flags_admin_write on public.product_flags;
create policy flags_admin_write on public.product_flags for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists requests_admin on public.requests;
create policy requests_admin on public.requests for select using (public.is_admin());
drop policy if exists requests_admin_update on public.requests;
create policy requests_admin_update on public.requests for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists audit_admin_read on public.audit_log;
create policy audit_admin_read on public.audit_log for select using (public.is_admin());
drop policy if exists audit_admin_insert on public.audit_log;
create policy audit_admin_insert on public.audit_log for insert with check (public.is_admin());
drop policy if exists admins_self_read on public.admins;
create policy admins_self_read on public.admins for select using (public.is_admin());
-- app_secrets: sin políticas → nadie la lee por la API

-- ───────── Funciones públicas validadas ─────────
create or replace function public._clean(t text, maxlen int) returns text
language sql immutable as $$ select nullif(left(btrim(coalesce(t,'')), maxlen), '') $$;

create or replace function public._validate_customer(c jsonb, need_shipping boolean) returns jsonb
language plpgsql immutable as $$
declare
  name text := public._clean(c->>'name', 120);
  email text := public._clean(c->>'email', 160);
  phone text := public._clean(c->>'phone', 40);
  out jsonb;
begin
  if name is null then raise exception 'nombre_requerido'; end if;
  if email is null and phone is null then raise exception 'contacto_requerido'; end if;
  if email is not null and email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'correo_invalido'; end if;
  if coalesce((c->>'consent')::boolean,false) is not true then raise exception 'consentimiento_requerido'; end if;
  out := jsonb_build_object(
    'name', name, 'email', email, 'phone', phone,
    'clinic', public._clean(c->>'clinic', 160), 'specialty', public._clean(c->>'specialty', 80),
    'city', public._clean(c->>'city', 80), 'state', public._clean(c->>'state', 80), 'country', coalesce(public._clean(c->>'country', 60),'México'),
    'comments', public._clean(c->>'comments', 2000), 'consent', true, 'consent_at', now());
  if need_shipping then
    if email is null or phone is null then raise exception 'correo_y_telefono_requeridos'; end if;
    if public._clean(c->>'address', 300) is null or public._clean(c->>'zip', 10) is null or public._clean(c->>'city', 80) is null or public._clean(c->>'state', 80) is null then
      raise exception 'direccion_requerida'; end if;
    out := out || jsonb_build_object('address', public._clean(c->>'address',300), 'zip', public._clean(c->>'zip',10), 'rfc', public._clean(c->>'rfc',13), 'invoice', coalesce((c->>'invoice')::boolean,false));
  end if;
  return out;
end $$;

create or replace function public._validate_items(items jsonb) returns jsonb
language plpgsql immutable as $$
declare it jsonb; out jsonb := '[]'::jsonb; q int;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then raise exception 'carrito_vacio'; end if;
  if jsonb_array_length(items) > 60 then raise exception 'demasiados_articulos'; end if;
  for it in select * from jsonb_array_elements(items) loop
    q := (it->>'qty')::int;
    if q is null or q < 1 or q > 999 then raise exception 'cantidad_invalida'; end if;
    if public._clean(it->>'refKey', 160) is null or public._clean(it->>'label', 240) is null then raise exception 'articulo_invalido'; end if;
    out := out || jsonb_build_array(jsonb_build_object(
      'refKey', public._clean(it->>'refKey',160), 'priceKey', public._clean(it->>'priceKey',160),
      'productId', public._clean(it->>'productId',80), 'label', public._clean(it->>'label',240),
      'detail', public._clean(it->>'detail',300), 'qty', q));
  end loop;
  return out;
end $$;

create or replace function public._next_folio(prefix text) returns text
language sql volatile as $$
  select prefix || '-' || to_char(now() at time zone 'America/Mexico_City','YYMMDD') || '-' || upper(substr(encode(extensions.gen_random_bytes(3),'hex'),1,5));
$$;

create or replace function public.submit_quote(payload jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r public.requests; cust jsonb; its jsonb; idem text := public._clean(payload->>'idempotencyKey', 80);
begin
  if idem is null or length(idem) < 16 then raise exception 'clave_invalida'; end if;
  select * into r from public.requests where idempotency_key = idem;
  if found then return jsonb_build_object('folio', r.folio, 'accessKey', r.access_key, 'duplicate', true); end if;
  cust := public._validate_customer(payload->'customer', false);
  its := public._validate_items(payload->'items');
  insert into public.requests(folio, kind, status, idempotency_key, customer, items)
  values (public._next_folio('DSN-C'), 'cotizacion', 'nueva', idem, cust, its) returning * into r;
  return jsonb_build_object('folio', r.folio, 'accessKey', r.access_key);
end $$;

create or replace function public.submit_order(payload jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare r public.requests; cust jsonb; its jsonb; idem text := public._clean(payload->>'idempotencyKey', 80);
  it jsonb; p public.prices; total numeric := 0; priced jsonb := '[]'::jsonb;
begin
  if idem is null or length(idem) < 16 then raise exception 'clave_invalida'; end if;
  select * into r from public.requests where idempotency_key = idem;
  if found then return jsonb_build_object('folio', r.folio, 'accessKey', r.access_key, 'total', r.total_mxn, 'duplicate', true); end if;
  cust := public._validate_customer(payload->'customer', true);
  its := public._validate_items(payload->'items');
  for it in select * from jsonb_array_elements(its) loop
    select * into p from public.prices where ref_key = coalesce(it->>'priceKey', it->>'refKey');
    if not found or p.price_mxn is null or p.available is not true then raise exception 'sin_precio:%', it->>'label'; end if;
    total := total + p.price_mxn * (it->>'qty')::int;
    priced := priced || jsonb_build_array(it || jsonb_build_object('unitPrice', p.price_mxn, 'lineTotal', p.price_mxn * (it->>'qty')::int));
  end loop;
  insert into public.requests(folio, kind, status, idempotency_key, customer, items, total_mxn)
  values (public._next_folio('DSN-P'), 'pedido', 'pendiente_pago', idem, cust, priced, total) returning * into r;
  return jsonb_build_object('folio', r.folio, 'accessKey', r.access_key, 'total', total);
end $$;

create or replace function public.get_request(p_folio text, p_key text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('folio', folio, 'kind', kind, 'status', status, 'items', items, 'total', total_mxn,
    'customer', jsonb_build_object('name', customer->>'name', 'clinic', customer->>'clinic', 'city', customer->>'city'),
    'payment', jsonb_build_object('status', payment->>'status'), 'createdAt', created_at)
  from public.requests where folio = p_folio and access_key = p_key;
$$;

-- Webhook de pago: solo con el secreto del servidor
create or replace function public.record_payment(p_folio text, p_secret text, p_status text, p_payment jsonb) returns boolean
language plpgsql volatile security definer set search_path = public as $$
declare s text;
begin
  select value into s from public.app_secrets where name = 'webhook_secret';
  if s is null or p_secret is distinct from s then raise exception 'no_autorizado'; end if;
  update public.requests set
    payment = payment || coalesce(p_payment,'{}'::jsonb) || jsonb_build_object('status', p_status, 'updated_at', now()),
    status = case p_status when 'approved' then 'pagado' when 'rejected' then 'pago_rechazado' when 'cancelled' then 'cancelado' else status end,
    updated_at = now()
  where folio = p_folio and kind = 'pedido';
  insert into public.audit_log(actor, action, detail) values ('mercadopago', 'pago', jsonb_build_object('folio', p_folio, 'status', p_status));
  return found;
end $$;

-- Permisos de ejecución
revoke all on function public.submit_quote(jsonb) from public;
revoke all on function public.submit_order(jsonb) from public;
revoke all on function public.get_request(text,text) from public;
revoke all on function public.record_payment(text,text,text,jsonb) from public;
grant execute on function public.submit_quote(jsonb) to anon, authenticated;
grant execute on function public.submit_order(jsonb) to anon, authenticated;
grant execute on function public.get_request(text,text) to anon, authenticated;
grant execute on function public.record_payment(text,text,text,jsonb) to anon, authenticated;
revoke all on function public._validate_customer(jsonb,boolean) from public, anon, authenticated;
revoke all on function public._validate_items(jsonb) from public, anon, authenticated;
revoke all on function public._next_folio(text) from public, anon, authenticated;

-- Ajustes iniciales (sin datos de contacto inventados)
insert into public.settings(key, value) values ('public', jsonb_build_object(
  'businessName', 'DSN Dental Supply Norte',
  'tagline', 'Distribuidor de equipos e insumos dentales',
  'authorizedDistributor', true,
  'whatsapp', null, 'phone', null, 'email', null, 'address', null, 'city', null, 'hours', null,
  'showVitesa', true, 'currency', 'MXN', 'pricesIncludeVat', true
)) on conflict (key) do nothing;

insert into public.app_secrets(name, value) values ('webhook_secret', encode(extensions.gen_random_bytes(24),'hex')) on conflict do nothing;
