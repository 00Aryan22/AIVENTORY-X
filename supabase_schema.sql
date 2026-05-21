-- ═══════════════════════════════════════════════════════════════
-- AIVENTORY X — SUPABASE POSTGRESQL SCHEMA
-- Paste this in the Supabase SQL Editor to initialize all tables,
-- row-level security (RLS) policies, and realtime replication.
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES TABLE (ROLE-BASED AUTH)
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    email text not null,
    full_name text,
    role text not null default 'staff' check (role in ('admin', 'manager', 'staff')),
    avatar_url text,
    phone text,
    store_name text default 'AIVENTORY Superstore',
    gstin text,
    address text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS for Profiles
alter table public.profiles enable row level security;

create policy "Users can view their own profile" on public.profiles
    for select using (auth.uid() = id);

create policy "Users can update their own profile" on public.profiles
    for update using (auth.uid() = id);

-- 2. PRODUCTS TABLE
create table public.products (
    id uuid default gen_random_uuid() primary key,
    name text not null,
    category text not null,
    price numeric(12,2) not null,
    cost_price numeric(12,2) not null,
    stock integer not null default 0,
    min_stock integer not null default 5,
    sku text not null unique,
    barcode text,
    image_url text,
    description text,
    is_active boolean default true not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    user_id uuid references public.profiles(id) on delete set null
);

-- Enable RLS for Products
alter table public.products enable row level security;

create policy "Anyone authenticated can view active products" on public.products
    for select using (auth.role() = 'authenticated');

create policy "Admins and Managers can insert products" on public.products
    for insert with check (
        exists (
            select 1 from public.profiles 
            where id = auth.uid() and role in ('admin', 'manager')
        )
    );

create policy "Admins and Managers can update products" on public.products
    for update using (
        exists (
            select 1 from public.profiles 
            where id = auth.uid() and role in ('admin', 'manager')
        )
    );

create policy "Admins can delete products" on public.products
    for delete using (
        exists (
            select 1 from public.profiles 
            where id = auth.uid() and role = 'admin'
        )
    );

-- 3. INVENTORY LOGS TABLE (REALTIME STOCK UPDATES)
create table public.inventory_logs (
    id uuid default gen_random_uuid() primary key,
    product_id uuid references public.products(id) on delete cascade not null,
    product_name text,
    action text not null check (action in ('add', 'remove', 'adjust', 'sale')),
    quantity integer not null,
    previous_stock integer not null,
    new_stock integer not null,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    user_id uuid references public.profiles(id) on delete set null
);

alter table public.inventory_logs enable row level security;

create policy "Anyone authenticated can view inventory logs" on public.inventory_logs
    for select using (auth.role() = 'authenticated');

create policy "Anyone authenticated can insert inventory logs" on public.inventory_logs
    for insert with check (auth.role() = 'authenticated');

-- 4. ORDERS TABLE (BILLING AND SALES)
create table public.orders (
    id uuid default gen_random_uuid() primary key,
    order_number text not null unique,
    items jsonb not null, -- Array of OrderItem
    subtotal numeric(12,2) not null,
    tax_rate numeric(4,2) default 18.00 not null,
    tax_amount numeric(12,2) not null,
    discount numeric(12,2) default 0.00 not null,
    total numeric(12,2) not null,
    payment_method text not null check (payment_method in ('cash', 'card', 'upi', 'qr')),
    payment_status text not null default 'completed' check (payment_status in ('pending', 'completed', 'failed', 'refunded')),
    customer_name text,
    customer_phone text,
    notes text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    user_id uuid references public.profiles(id) on delete set null
);

alter table public.orders enable row level security;

create policy "Anyone authenticated can view orders" on public.orders
    for select using (auth.role() = 'authenticated');

create policy "Anyone authenticated can insert orders" on public.orders
    for insert with check (auth.role() = 'authenticated');

-- 5. NOTIFICATIONS TABLE
create table public.notifications (
    id uuid default gen_random_uuid() primary key,
    title text not null,
    message text not null,
    type text not null default 'info' check (type in ('info', 'warning', 'success', 'error')),
    is_read boolean default false not null,
    action_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    user_id uuid references public.profiles(id) on delete cascade
);

alter table public.notifications enable row level security;

create policy "Users can view their own notifications" on public.notifications
    for select using (auth.uid() = user_id);

create policy "Users can update their own notifications" on public.notifications
    for update using (auth.uid() = user_id);

-- 6. REALTIME REPLICATION ENABLEMENT
begin;
  -- Remove existing publication if exists
  drop publication if exists supabase_realtime;
  
  -- Create publication for tables we want to replicate in realtime
  create publication supabase_realtime for table 
    public.products, 
    public.inventory_logs, 
    public.notifications;
commit;

-- 7. AUTO PROFILE CREATION ON USER SIGNUP TRIGGER
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', 'Staff Member'),
    coalesce(new.raw_user_meta_data->>'role', 'staff')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
