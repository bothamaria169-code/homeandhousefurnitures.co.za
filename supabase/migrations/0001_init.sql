-- Home and House Furnitures schema. Apply with `supabase db push` or paste into the SQL editor.

create type coupon_type as enum ('fixed', 'percent', 'shipping');
create type coupon_source as enum ('public', 'wheel', 'checkin', 'coins');
create type order_status as enum ('pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled');
create type referral_status as enum ('invited', 'joined', 'purchased');

create table categories (
  id    text primary key,
  name  text not null,
  slug  text not null unique,
  icon  text not null,
  image text not null
);

create table products (
  id             text primary key,
  name           text not null,
  slug           text not null unique,
  description    text not null,
  category_id    text not null references categories (id),
  images         text[] not null default '{}',
  base_price     numeric(10,2) not null check (base_price > 0),
  sale_price     numeric(10,2) not null check (sale_price > 0),
  discount_pct   int generated always as (round((1 - sale_price / base_price) * 100)::int) stored,
  stock          int not null default 0 check (stock >= 0),
  sold_count     int not null default 0,
  rating         numeric(2,1) not null default 0 check (rating between 0 and 5),
  review_count   int not null default 0,
  is_flash_sale  boolean not null default false,
  flash_ends_at  timestamptz,
  is_best_seller boolean not null default false,
  free_shipping  boolean not null default false,
  specs          jsonb not null default '{}',
  dimensions     text not null default '',
  care           text not null default '',
  created_at     timestamptz not null default now(),
  check (sale_price <= base_price),
  check (not is_flash_sale or flash_ends_at is not null)
);
create index on products (category_id);

create table variants (
  id          text primary key,
  product_id  text not null references products (id) on delete cascade,
  color       text,
  size        text,
  material    text,
  price_delta numeric(10,2) not null default 0,
  stock       int not null default 0 check (stock >= 0),
  sku         text not null unique
);
create index on variants (product_id);

create table coupons (
  id          text primary key,
  code        text not null unique check (code = upper(code)),
  label       text not null,
  type        coupon_type not null,
  value       numeric(10,2) not null default 0,
  min_spend   numeric(10,2) not null default 0,
  expires_at  timestamptz not null,
  usage_limit int,
  used_count  int not null default 0,
  source      coupon_source not null default 'public'
);

create table orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text not null unique,
  user_id          uuid references auth.users (id) on delete set null,
  email            text,
  status           order_status not null default 'pending',
  subtotal         numeric(10,2) not null,
  discount         numeric(10,2) not null default 0,
  shipping         numeric(10,2) not null default 0,
  total            numeric(10,2) not null check (total >= 0),
  coupon_code      text,
  shipping_method  text not null default 'standard' check (shipping_method in ('standard', 'express', 'collection')),
  shipping_address jsonb,
  payment_ref      text,
  -- Paid for, but stock ran out while the shopper was at Stripe. Needs a person.
  needs_review     boolean not null default false,
  created_at       timestamptz not null default now()
);
create index on orders (user_id);

create table order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders (id) on delete cascade,
  variant_id text not null references variants (id),
  qty        int not null check (qty > 0),
  unit_price numeric(10,2) not null
);
create index on order_items (order_id);

create table reviews (
  id                text primary key default gen_random_uuid()::text,
  product_id        text not null references products (id) on delete cascade,
  user_id           uuid references auth.users (id) on delete set null,
  author_name       text not null,
  rating            int not null check (rating between 1 and 5),
  title             text not null,
  body              text not null,
  images            text[] not null default '{}',
  verified_purchase boolean not null default false,
  created_at        timestamptz not null default now()
);
create index on reviews (product_id, created_at desc);

create table wishlist (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  product_id text not null references products (id) on delete cascade,
  unique (user_id, product_id)
);

create table users_coins (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null unique references auth.users (id) on delete cascade,
  balance         int not null default 0 check (balance >= 0),
  last_checkin_at timestamptz
);

create table referrals (
  id             uuid primary key default gen_random_uuid(),
  referrer_id    uuid not null references auth.users (id) on delete cascade,
  referee_email  text not null,
  status         referral_status not null default 'invited',
  reward_granted boolean not null default false,
  unique (referrer_id, referee_email)
);

-- ---------------------------------------------------------------- Order logic

-- Saves a pending order and its items together. Called by POST /api/checkout.
create function create_order(p_order jsonb, p_items jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_id uuid := (p_order ->> 'id')::uuid;
begin
  insert into orders (id, order_number, user_id, email, subtotal, discount, shipping, total, coupon_code, shipping_method, shipping_address)
  values (
    v_id, p_order ->> 'order_number', (p_order ->> 'user_id')::uuid, lower(p_order ->> 'email'),
    (p_order ->> 'subtotal')::numeric, (p_order ->> 'discount')::numeric, (p_order ->> 'shipping')::numeric,
    (p_order ->> 'total')::numeric, p_order ->> 'coupon_code', p_order ->> 'shipping_method',
    nullif(p_order -> 'shipping_address', 'null'::jsonb)
  );
  insert into order_items (order_id, variant_id, qty, unit_price)
  select v_id, i ->> 'variant_id', (i ->> 'qty')::int, (i ->> 'unit_price')::numeric
  from jsonb_array_elements(p_items) i;
  return v_id;
end $$;

-- Marks an order paid, takes stock and counts the coupon. Running it twice for
-- the same order changes nothing, because Stripe may deliver a webhook twice.
-- Returns true only the first time, so the confirmation email goes out once.
create function mark_order_paid(p_order_id uuid, p_payment_ref text, p_email text, p_address jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare
  v_coupon text;
  v_item   record;
  v_short  boolean := false;
begin
  update orders
     set status = 'paid', payment_ref = p_payment_ref, email = coalesce(email, lower(p_email)),
         shipping_address = coalesce(shipping_address, p_address)
   where id = p_order_id and status = 'pending'
   returning coupon_code into v_coupon;
  if not found then return false; end if;

  -- Ordered by id so two orders at once cannot deadlock.
  for v_item in
    select variant_id, sum(qty)::int as qty from order_items where order_id = p_order_id group by variant_id order by variant_id
  loop
    update variants set stock = stock - v_item.qty where id = v_item.variant_id and stock >= v_item.qty;
    if not found then
      update variants set stock = 0 where id = v_item.variant_id;
      v_short := true;
    end if;
    update products p
       set stock = (select coalesce(sum(stock), 0) from variants where product_id = p.id), sold_count = sold_count + v_item.qty
     where p.id = (select product_id from variants where id = v_item.variant_id);
  end loop;

  if v_short then update orders set needs_review = true where id = p_order_id; end if;
  if v_coupon is not null then update coupons set used_count = used_count + 1 where code = v_coupon; end if;
  return true;
end $$;

revoke execute on function create_order(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function mark_order_paid(uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function create_order(jsonb, jsonb) to service_role;
grant execute on function mark_order_paid(uuid, text, text, jsonb) to service_role;

-- --------------------------------------------------------- Row level security
-- Anything without a policy is reachable only with the service role key.

alter table categories  enable row level security;
alter table products    enable row level security;
alter table variants    enable row level security;
alter table coupons     enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;
alter table reviews     enable row level security;
alter table wishlist    enable row level security;
alter table users_coins enable row level security;
alter table referrals   enable row level security;

create policy "public read" on categories for select using (true);
create policy "public read" on products   for select using (true);
create policy "public read" on variants   for select using (true);
create policy "public read" on reviews    for select using (true);

create policy "own orders" on orders for select using (user_id = (select auth.uid()));
create policy "own order items" on order_items for select
  using (exists (select 1 from orders o where o.id = order_id and o.user_id = (select auth.uid())));
create policy "own wishlist" on wishlist for all
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Coins and referrals are read-only to shoppers: only the server may grant rewards.
create policy "own coins" on users_coins for select using (user_id = (select auth.uid()));
create policy "own referrals" on referrals for select using (referrer_id = (select auth.uid()));
