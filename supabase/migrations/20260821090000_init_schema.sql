-- =============================================================================
--  BAK Capitals Nepal — initial schema
-- =============================================================================
--  Derived from the existing UI: the Super Admin dashboard (app/(dashboard)),
--  the Vendor Portal (app/(vendor)) and the public landing page.
--
--  Conventions applied to EVERY table
--  ---------------------------------------------------------------------------
--    id          bigint identity   Internal surrogate key. Never exposed.
--    public_id   uuid              External identifier — safe to put in URLs,
--                                  API payloads and client state.
--    status      boolean           Row is active/enabled. `false` is a soft
--                                  disable: the row is retained for history but
--                                  hidden from normal listings.
--    created_at  timestamptz
--    updated_at  timestamptz       Maintained by the set_updated_at() trigger.
--
--  `status` is deliberately NOT the domain lifecycle. The UI needs multi-value
--  states (Pending / Processing / Ready / Delivered / Cancelled, Available /
--  On Delivery / Offline, ...), so each table carries its own named enum column
--  — order_state, delivery_state, availability, approval_state, stock_state.
--
--  `code` holds the human reference the UI already displays (ORD-2048, V-001,
--  DEL-10284). It is distinct from public_id: a code is meaningful to staff and
--  customers, a public_id is an opaque handle.
-- =============================================================================

-- gen_random_uuid() is core in PostgreSQL 13+; pgcrypto covers older servers.
create extension if not exists pgcrypto;

-- Trigram matching, for the product/customer search boxes (see section 13).
create extension if not exists pg_trgm;


-- =============================================================================
--  1. Shared trigger
-- =============================================================================

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;


-- =============================================================================
--  2. Enumerated domain states
-- =============================================================================
--  Values are snake_case; the UI maps them to display labels
--  ('out_for_delivery' -> "Out for Delivery').

create type app_role as enum (
    'super_admin',
    'vendor_owner',
    'vendor_staff',
    'rider',
    'customer'
);

-- Vendors and riders are reviewed before they can trade.
create type approval_state as enum ('pending', 'active', 'suspended', 'rejected');

-- Landing-page applications, before an account exists.
create type review_state as enum ('new', 'in_review', 'approved', 'rejected');

create type stock_state as enum ('active', 'low_stock', 'out_of_stock');

create type payment_state as enum ('paid', 'unpaid', 'cod');

create type payment_method as enum ('cash', 'cod', 'card', 'wallet', 'bank_transfer');

-- The order's own lifecycle, driven by the vendor.
create type order_state as enum (
    'pending',
    'processing',
    'ready',
    'out_for_delivery',
    'delivered',
    'cancelled'
);

-- Where the order sits with respect to its delivery request.
create type fulfilment_state as enum (
    'not_requested',
    'requested',
    'assigned',
    'on_the_way',
    'delivered'
);

-- The delivery job's own lifecycle, driven by the rider.
create type delivery_state as enum (
    'pending',
    'assigned',
    'pickup_confirmed',
    'picked_up',
    'on_the_way',
    'delivered',
    'cancelled',
    'failed'
);

create type rider_availability as enum ('available', 'on_delivery', 'offline');

create type vehicle_type as enum ('bike', 'van');

create type vehicle_state as enum (
    'available',
    'assigned',
    'on_delivery',
    'maintenance',
    'inactive'
);

create type payout_state as enum ('scheduled', 'processing', 'paid', 'failed');

create type notification_category as enum (
    'orders',
    'deliveries',
    'payments',
    'vendors',
    'riders',
    'vehicles',
    'system'
);


-- =============================================================================
--  3. Identity
-- =============================================================================

-- One row per human. Mirrors Supabase auth.users without a hard cross-schema
-- FK, so the schema also applies cleanly through Prisma Migrate.
--   On Supabase, add:
--     alter table profiles add constraint profiles_auth_user_id_fkey
--       foreign key (auth_user_id) references auth.users (id) on delete cascade;
create table profiles (
    id            bigint generated always as identity primary key,
    public_id     uuid        not null default gen_random_uuid(),
    status        boolean     not null default true,
    auth_user_id  uuid,
    role          app_role    not null default 'customer',
    full_name     text        not null,
    email         text,
    phone         text,
    avatar_url    text,
    last_seen_at  timestamptz,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now(),

    constraint profiles_public_id_key    unique (public_id),
    constraint profiles_auth_user_id_key unique (auth_user_id),
    constraint profiles_email_key        unique (email)
);

comment on column profiles.status is
    'Account is enabled. false = deactivated, history retained.';


-- =============================================================================
--  4. Reference data
-- =============================================================================

-- Kathmandu Valley delivery zones (lib/mock-data.ts kathmanduAreas).
create table service_areas (
    id         bigint generated always as identity primary key,
    public_id  uuid        not null default gen_random_uuid(),
    status     boolean     not null default true,
    code       text        not null,
    name       text        not null,
    city       text        not null default 'Kathmandu',
    district   text        not null default 'Kathmandu',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),

    constraint service_areas_public_id_key unique (public_id),
    constraint service_areas_code_key      unique (code),
    constraint service_areas_name_key      unique (name)
);

comment on column service_areas.status is
    'Area is served. false = temporarily out of coverage.';


create table product_categories (
    id          bigint generated always as identity primary key,
    public_id   uuid        not null default gen_random_uuid(),
    status      boolean     not null default true,
    code        text        not null,
    name        text        not null,
    description text,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),

    constraint product_categories_public_id_key unique (public_id),
    constraint product_categories_code_key      unique (code),
    constraint product_categories_name_key      unique (name)
);


-- =============================================================================
--  5. Vendors
-- =============================================================================

create table vendors (
    id                  bigint         generated always as identity primary key,
    public_id           uuid           not null default gen_random_uuid(),
    status              boolean        not null default true,
    code                text           not null,          -- "V-001"
    owner_profile_id    bigint,
    area_id             bigint         not null,
    business_name       text           not null,
    owner_name          text           not null,
    phone               text           not null,
    email               text,
    address_line        text           not null,
    city                text           not null default 'Kathmandu',
    district            text           not null default 'Kathmandu',
    pan_vat             text,
    registration_number text,
    opening_time        time,
    closing_time        time,
    is_store_open       boolean        not null default true,
    approval_state      approval_state not null default 'pending',
    rating              numeric(2, 1),
    created_at          timestamptz    not null default now(),
    updated_at          timestamptz    not null default now(),

    constraint vendors_public_id_key unique (public_id),
    constraint vendors_code_key      unique (code),

    constraint vendors_owner_profile_id_fkey foreign key (owner_profile_id)
        references profiles (id) on delete set null,
    constraint vendors_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete restrict,

    constraint vendors_rating_range check (rating is null or rating between 0 and 5)
);

comment on column vendors.status is
    'Vendor record is active. Distinct from approval_state (pending/suspended) '
    'and from is_store_open (today''s trading hours).';


-- "Become a Vendor" on the landing page — submitted before an account exists.
create table vendor_applications (
    id                 bigint       generated always as identity primary key,
    public_id          uuid         not null default gen_random_uuid(),
    status             boolean      not null default true,
    business_name      text         not null,
    owner_name         text         not null,
    phone              text         not null,
    email              text,
    area_id            bigint,
    message            text,
    review_state       review_state not null default 'new',
    reviewed_by        bigint,
    reviewed_at        timestamptz,
    created_vendor_id  bigint,
    created_at         timestamptz  not null default now(),
    updated_at         timestamptz  not null default now(),

    constraint vendor_applications_public_id_key unique (public_id),

    constraint vendor_applications_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete set null,
    constraint vendor_applications_reviewed_by_fkey foreign key (reviewed_by)
        references profiles (id) on delete set null,
    constraint vendor_applications_created_vendor_id_fkey foreign key (created_vendor_id)
        references vendors (id) on delete set null
);


-- =============================================================================
--  6. Catalogue
-- =============================================================================

create table products (
    id                 bigint        generated always as identity primary key,
    public_id          uuid          not null default gen_random_uuid(),
    status             boolean       not null default true,
    code               text          not null,             -- "P-001"
    vendor_id          bigint        not null,
    category_id        bigint,
    name               text          not null,
    sku                text          not null,
    description        text,
    price              numeric(12, 2) not null,
    discount_price     numeric(12, 2),
    stock_quantity     integer       not null default 0,
    min_order_quantity integer       not null default 1,
    max_order_quantity integer,
    weight_grams       integer,
    brand              text,
    image_url          text,
    stock_state        stock_state   not null default 'active',
    created_at         timestamptz   not null default now(),
    updated_at         timestamptz   not null default now(),

    constraint products_public_id_key    unique (public_id),
    constraint products_code_key         unique (code),
    constraint products_vendor_sku_key   unique (vendor_id, sku),

    constraint products_vendor_id_fkey foreign key (vendor_id)
        references vendors (id) on delete cascade,
    constraint products_category_id_fkey foreign key (category_id)
        references product_categories (id) on delete set null,

    constraint products_price_positive     check (price >= 0),
    constraint products_discount_sensible  check (discount_price is null or discount_price <= price),
    constraint products_stock_non_negative check (stock_quantity >= 0),
    constraint products_order_qty_sensible check (
        max_order_quantity is null or max_order_quantity >= min_order_quantity
    )
);

comment on column products.status is
    'Product is listed. stock_state separately reports active/low_stock/out_of_stock.';


-- =============================================================================
--  7. Customers
-- =============================================================================

create table customers (
    id          bigint      generated always as identity primary key,
    public_id   uuid        not null default gen_random_uuid(),
    status      boolean     not null default true,
    code        text        not null,                      -- "C-001"
    profile_id  bigint,                                     -- null = guest
    area_id     bigint,
    full_name   text        not null,
    phone       text        not null,
    email       text,
    notes       text,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),

    constraint customers_public_id_key  unique (public_id),
    constraint customers_code_key       unique (code),
    constraint customers_profile_id_key unique (profile_id),

    constraint customers_profile_id_fkey foreign key (profile_id)
        references profiles (id) on delete set null,
    constraint customers_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete set null
);

comment on column customers.status is
    'Maps to the Active/Inactive column in the customers table UI.';


create table customer_addresses (
    id           bigint      generated always as identity primary key,
    public_id    uuid        not null default gen_random_uuid(),
    status       boolean     not null default true,
    customer_id  bigint      not null,
    area_id      bigint,
    label        text        not null default 'Home',
    address_line text        not null,
    landmark     text,
    is_default   boolean     not null default false,
    created_at   timestamptz not null default now(),
    updated_at   timestamptz not null default now(),

    constraint customer_addresses_public_id_key unique (public_id),

    constraint customer_addresses_customer_id_fkey foreign key (customer_id)
        references customers (id) on delete cascade,
    constraint customer_addresses_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete set null
);

-- At most one default address per customer.
create unique index customer_addresses_one_default
    on customer_addresses (customer_id)
    where is_default;


-- =============================================================================
--  8. Fleet
-- =============================================================================

create table riders (
    id               bigint             generated always as identity primary key,
    public_id        uuid               not null default gen_random_uuid(),
    status           boolean            not null default true,
    code             text               not null,          -- "R-001"
    profile_id       bigint,
    area_id          bigint,
    full_name        text               not null,
    initials         text               not null,
    phone            text               not null,
    email            text,
    licence_number   text,
    availability     rider_availability not null default 'offline',
    approval_state   approval_state     not null default 'pending',
    rating           numeric(2, 1),
    total_deliveries integer            not null default 0,
    last_active_at   timestamptz,
    created_at       timestamptz        not null default now(),
    updated_at       timestamptz        not null default now(),

    constraint riders_public_id_key  unique (public_id),
    constraint riders_code_key       unique (code),
    constraint riders_profile_id_key unique (profile_id),

    constraint riders_profile_id_fkey foreign key (profile_id)
        references profiles (id) on delete set null,
    constraint riders_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete set null,

    constraint riders_rating_range        check (rating is null or rating between 0 and 5),
    constraint riders_deliveries_positive check (total_deliveries >= 0)
);

comment on column riders.status is
    'Rider record is active. availability holds today''s available/on_delivery/offline.';


-- "Join as a Rider" on the landing page.
create table rider_applications (
    id               bigint       generated always as identity primary key,
    public_id        uuid         not null default gen_random_uuid(),
    status           boolean      not null default true,
    full_name        text         not null,
    phone            text         not null,
    email            text,
    area_id          bigint,
    vehicle_type     vehicle_type,
    message          text,
    review_state     review_state not null default 'new',
    reviewed_by      bigint,
    reviewed_at      timestamptz,
    created_rider_id bigint,
    created_at       timestamptz  not null default now(),
    updated_at       timestamptz  not null default now(),

    constraint rider_applications_public_id_key unique (public_id),

    constraint rider_applications_area_id_fkey foreign key (area_id)
        references service_areas (id) on delete set null,
    constraint rider_applications_reviewed_by_fkey foreign key (reviewed_by)
        references profiles (id) on delete set null,
    constraint rider_applications_created_rider_id_fkey foreign key (created_rider_id)
        references riders (id) on delete set null
);


create table vehicles (
    id                  bigint        generated always as identity primary key,
    public_id           uuid          not null default gen_random_uuid(),
    status              boolean       not null default true,
    code                text          not null,            -- "VH-001"
    registration_number text          not null,            -- "BA 12 PA 3456"
    vehicle_type        vehicle_type  not null,
    capacity_label      text          not null,            -- "Up to 15 kg"
    capacity_kg         integer,
    current_rider_id    bigint,
    vehicle_state       vehicle_state not null default 'available',
    last_service_on     date,
    created_at          timestamptz   not null default now(),
    updated_at          timestamptz   not null default now(),

    constraint vehicles_public_id_key           unique (public_id),
    constraint vehicles_code_key                unique (code),
    constraint vehicles_registration_number_key unique (registration_number),

    constraint vehicles_current_rider_id_fkey foreign key (current_rider_id)
        references riders (id) on delete set null,

    constraint vehicles_capacity_positive check (capacity_kg is null or capacity_kg > 0)
);

comment on column vehicles.status is
    'Vehicle is in the fleet. vehicle_state holds available/assigned/on_delivery/'
    'maintenance/inactive.';


-- Who had which vehicle, and when. `vehicles.current_rider_id` is the shortcut
-- for "right now"; this table is the audit trail behind it.
create table rider_vehicle_assignments (
    id          bigint      generated always as identity primary key,
    public_id   uuid        not null default gen_random_uuid(),
    status      boolean     not null default true,
    rider_id    bigint      not null,
    vehicle_id  bigint      not null,
    assigned_by bigint,
    assigned_at timestamptz not null default now(),
    released_at timestamptz,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),

    constraint rider_vehicle_assignments_public_id_key unique (public_id),

    constraint rider_vehicle_assignments_rider_id_fkey foreign key (rider_id)
        references riders (id) on delete cascade,
    constraint rider_vehicle_assignments_vehicle_id_fkey foreign key (vehicle_id)
        references vehicles (id) on delete cascade,
    constraint rider_vehicle_assignments_assigned_by_fkey foreign key (assigned_by)
        references profiles (id) on delete set null,

    constraint rider_vehicle_assignments_period check (
        released_at is null or released_at >= assigned_at
    )
);

-- A vehicle can only be held by one rider at a time.
create unique index rider_vehicle_assignments_one_active_per_vehicle
    on rider_vehicle_assignments (vehicle_id)
    where released_at is null;


-- =============================================================================
--  9. Orders
-- =============================================================================

create table orders (
    id                  bigint           generated always as identity primary key,
    public_id           uuid             not null default gen_random_uuid(),
    status              boolean          not null default true,
    code                text             not null,          -- "ORD-2048"
    vendor_id           bigint           not null,
    customer_id         bigint           not null,
    delivery_area_id    bigint,

    -- Snapshots: the order must still read correctly if the customer later
    -- edits their profile or address.
    customer_name       text             not null,
    customer_phone      text             not null,
    customer_email      text,
    delivery_address    text             not null,

    subtotal            numeric(12, 2)   not null default 0,
    delivery_charge     numeric(12, 2)   not null default 0,
    discount            numeric(12, 2)   not null default 0,
    tax                 numeric(12, 2)   not null default 0,
    total               numeric(12, 2)   not null default 0,

    payment_state       payment_state    not null default 'unpaid',
    order_state         order_state      not null default 'pending',
    fulfilment_state    fulfilment_state not null default 'not_requested',

    special_instructions text,
    placed_at            timestamptz     not null default now(),
    confirmed_at         timestamptz,
    cancelled_at         timestamptz,
    cancellation_reason  text,
    created_at           timestamptz     not null default now(),
    updated_at           timestamptz     not null default now(),

    constraint orders_public_id_key unique (public_id),
    constraint orders_code_key      unique (code),

    constraint orders_vendor_id_fkey foreign key (vendor_id)
        references vendors (id) on delete restrict,
    constraint orders_customer_id_fkey foreign key (customer_id)
        references customers (id) on delete restrict,
    constraint orders_delivery_area_id_fkey foreign key (delivery_area_id)
        references service_areas (id) on delete set null,

    constraint orders_amounts_non_negative check (
        subtotal >= 0 and delivery_charge >= 0 and discount >= 0
        and tax >= 0 and total >= 0
    )
);

comment on column orders.status is
    'Order row is active. Cancellation lives in order_state = ''cancelled''.';


create table order_items (
    id           bigint         generated always as identity primary key,
    public_id    uuid           not null default gen_random_uuid(),
    status       boolean        not null default true,
    order_id     bigint         not null,
    product_id   bigint,                                    -- null if since deleted
    product_name text           not null,                   -- snapshot
    sku          text,
    unit_price   numeric(12, 2) not null,
    quantity     integer        not null,
    line_total   numeric(12, 2) not null,
    created_at   timestamptz    not null default now(),
    updated_at   timestamptz    not null default now(),

    constraint order_items_public_id_key unique (public_id),

    constraint order_items_order_id_fkey foreign key (order_id)
        references orders (id) on delete cascade,
    constraint order_items_product_id_fkey foreign key (product_id)
        references products (id) on delete set null,

    constraint order_items_quantity_positive check (quantity > 0),
    constraint order_items_price_positive    check (unit_price >= 0)
);


-- The "Order Timeline" panel on the order details page.
create table order_events (
    id               bigint      generated always as identity primary key,
    public_id        uuid        not null default gen_random_uuid(),
    status           boolean     not null default true,
    order_id         bigint      not null,
    event_state      order_state not null,
    note             text,
    actor_profile_id bigint,
    occurred_at      timestamptz not null default now(),
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),

    constraint order_events_public_id_key unique (public_id),

    constraint order_events_order_id_fkey foreign key (order_id)
        references orders (id) on delete cascade,
    constraint order_events_actor_profile_id_fkey foreign key (actor_profile_id)
        references profiles (id) on delete set null
);


-- =============================================================================
--  10. Deliveries
-- =============================================================================

create table deliveries (
    id                     bigint         generated always as identity primary key,
    public_id              uuid           not null default gen_random_uuid(),
    status                 boolean        not null default true,
    code                   text           not null,          -- "DEL-10284"
    order_id               bigint         not null,
    vendor_id              bigint         not null,
    customer_id            bigint         not null,
    rider_id               bigint,
    vehicle_id             bigint,

    pickup_area_id         bigint,
    pickup_address         text           not null,
    destination_area_id    bigint,
    destination_address    text           not null,

    package_note           text,
    delivery_state         delivery_state not null default 'pending',
    delivery_fee           numeric(12, 2) not null default 0,
    distance_km            numeric(6, 2),
    eta_minutes            integer,

    requested_at           timestamptz    not null default now(),
    assigned_at            timestamptz,
    picked_up_at           timestamptz,
    delivered_at           timestamptz,
    failure_reason         text,
    created_at             timestamptz    not null default now(),
    updated_at             timestamptz    not null default now(),

    constraint deliveries_public_id_key unique (public_id),
    constraint deliveries_code_key      unique (code),
    -- One delivery job per order.
    constraint deliveries_order_id_key  unique (order_id),

    constraint deliveries_order_id_fkey foreign key (order_id)
        references orders (id) on delete cascade,
    constraint deliveries_vendor_id_fkey foreign key (vendor_id)
        references vendors (id) on delete restrict,
    constraint deliveries_customer_id_fkey foreign key (customer_id)
        references customers (id) on delete restrict,
    constraint deliveries_rider_id_fkey foreign key (rider_id)
        references riders (id) on delete set null,
    constraint deliveries_vehicle_id_fkey foreign key (vehicle_id)
        references vehicles (id) on delete set null,
    constraint deliveries_pickup_area_id_fkey foreign key (pickup_area_id)
        references service_areas (id) on delete set null,
    constraint deliveries_destination_area_id_fkey foreign key (destination_area_id)
        references service_areas (id) on delete set null,

    constraint deliveries_eta_positive check (eta_minutes is null or eta_minutes >= 0),
    -- A delivered job must name who delivered it.
    constraint deliveries_delivered_has_rider check (
        delivery_state <> 'delivered' or rider_id is not null
    )
);


-- The "Delivery Timeline" panel on the delivery details page.
create table delivery_events (
    id               bigint         generated always as identity primary key,
    public_id        uuid           not null default gen_random_uuid(),
    status           boolean        not null default true,
    delivery_id      bigint         not null,
    event_state      delivery_state not null,
    note             text,
    actor_profile_id bigint,
    latitude         numeric(9, 6),
    longitude        numeric(9, 6),
    occurred_at      timestamptz    not null default now(),
    created_at       timestamptz    not null default now(),
    updated_at       timestamptz    not null default now(),

    constraint delivery_events_public_id_key unique (public_id),

    constraint delivery_events_delivery_id_fkey foreign key (delivery_id)
        references deliveries (id) on delete cascade,
    constraint delivery_events_actor_profile_id_fkey foreign key (actor_profile_id)
        references profiles (id) on delete set null
);


-- Feeds the rider rating and the "Customer Satisfaction" figure on Reports.
create table delivery_reviews (
    id          bigint      generated always as identity primary key,
    public_id   uuid        not null default gen_random_uuid(),
    status      boolean     not null default true,
    delivery_id bigint      not null,
    customer_id bigint      not null,
    rider_id    bigint,
    score       smallint    not null,
    comment     text,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),

    constraint delivery_reviews_public_id_key   unique (public_id),
    constraint delivery_reviews_delivery_id_key unique (delivery_id),

    constraint delivery_reviews_delivery_id_fkey foreign key (delivery_id)
        references deliveries (id) on delete cascade,
    constraint delivery_reviews_customer_id_fkey foreign key (customer_id)
        references customers (id) on delete cascade,
    constraint delivery_reviews_rider_id_fkey foreign key (rider_id)
        references riders (id) on delete set null,

    constraint delivery_reviews_score_range check (score between 1 and 5)
);


-- =============================================================================
--  11. Money
-- =============================================================================

create table payments (
    id                    bigint         generated always as identity primary key,
    public_id             uuid           not null default gen_random_uuid(),
    status                boolean        not null default true,
    code                  text           not null,          -- "PAY-0001"
    order_id              bigint         not null,
    method                payment_method not null,
    amount                numeric(12, 2) not null,
    payment_state         payment_state  not null default 'unpaid',
    collected_by_rider_id bigint,                            -- COD
    reference             text,
    collected_at          timestamptz,
    created_at            timestamptz    not null default now(),
    updated_at            timestamptz    not null default now(),

    constraint payments_public_id_key unique (public_id),
    constraint payments_code_key      unique (code),

    constraint payments_order_id_fkey foreign key (order_id)
        references orders (id) on delete cascade,
    constraint payments_collected_by_rider_id_fkey foreign key (collected_by_rider_id)
        references riders (id) on delete set null,

    constraint payments_amount_positive check (amount >= 0)
);


create table payouts (
    id            bigint         generated always as identity primary key,
    public_id     uuid           not null default gen_random_uuid(),
    status        boolean        not null default true,
    code          text           not null,                  -- "PO-0001"
    vendor_id     bigint         not null,
    amount        numeric(12, 2) not null,
    period_start  date           not null,
    period_end    date           not null,
    payout_state  payout_state   not null default 'scheduled',
    reference     text,
    processed_at  timestamptz,
    created_at    timestamptz    not null default now(),
    updated_at    timestamptz    not null default now(),

    constraint payouts_public_id_key unique (public_id),
    constraint payouts_code_key      unique (code),

    constraint payouts_vendor_id_fkey foreign key (vendor_id)
        references vendors (id) on delete restrict,

    constraint payouts_amount_positive check (amount >= 0),
    constraint payouts_period_ordered  check (period_end >= period_start)
);


-- =============================================================================
--  12. Platform
-- =============================================================================

create table notifications (
    id                   bigint                generated always as identity primary key,
    public_id            uuid                  not null default gen_random_uuid(),
    status               boolean               not null default true,
    recipient_profile_id bigint                not null,
    vendor_id            bigint,                             -- scopes vendor-portal alerts
    category             notification_category not null,
    title                text                  not null,
    body                 text,
    link_url             text,
    read_at              timestamptz,
    created_at           timestamptz           not null default now(),
    updated_at           timestamptz           not null default now(),

    constraint notifications_public_id_key unique (public_id),

    constraint notifications_recipient_profile_id_fkey foreign key (recipient_profile_id)
        references profiles (id) on delete cascade,
    constraint notifications_vendor_id_fkey foreign key (vendor_id)
        references vendors (id) on delete cascade
);

comment on column notifications.read_at is
    'null = unread. Replaces the boolean `read` flag in the mock data so the '
    'UI can show when it was read.';


-- "Recent Activity" on the Super Admin dashboard.
create table activity_logs (
    id               bigint      generated always as identity primary key,
    public_id        uuid        not null default gen_random_uuid(),
    status           boolean     not null default true,
    actor_profile_id bigint,
    action           text        not null,                  -- 'vendor.approved'
    description      text        not null,
    entity_table     text,
    entity_public_id uuid,
    created_at       timestamptz not null default now(),
    updated_at       timestamptz not null default now(),

    constraint activity_logs_public_id_key unique (public_id),

    constraint activity_logs_actor_profile_id_fkey foreign key (actor_profile_id)
        references profiles (id) on delete set null
);


-- Landing-page contact form.
create table contact_messages (
    id           bigint      generated always as identity primary key,
    public_id    uuid        not null default gen_random_uuid(),
    status       boolean     not null default true,
    full_name    text        not null,
    company_name text,
    phone        text,
    email        text        not null,
    message      text        not null,
    handled_by   bigint,
    handled_at   timestamptz,
    created_at   timestamptz not null default now(),
    updated_at   timestamptz not null default now(),

    constraint contact_messages_public_id_key unique (public_id),

    constraint contact_messages_handled_by_fkey foreign key (handled_by)
        references profiles (id) on delete set null
);


-- Landing-page testimonials section.
create table testimonials (
    id           bigint      generated always as identity primary key,
    public_id    uuid        not null default gen_random_uuid(),
    status       boolean     not null default true,
    author_name  text        not null,
    author_role  text,
    company_name text,
    quote        text        not null,
    rating       smallint,
    is_featured  boolean     not null default false,
    sort_order   integer     not null default 0,
    created_at   timestamptz not null default now(),
    updated_at   timestamptz not null default now(),

    constraint testimonials_public_id_key unique (public_id),

    constraint testimonials_rating_range check (rating is null or rating between 1 and 5)
);

comment on column testimonials.status is
    'Published. false = hidden from the landing page.';


-- =============================================================================
--  13. Indexes
-- =============================================================================
--  Unique constraints above already index public_id and code. These cover the
--  filters and joins the UI actually issues.

create index profiles_role_idx                on profiles (role) where status;

create index vendors_area_idx                 on vendors (area_id);
create index vendors_approval_state_idx       on vendors (approval_state);
create index vendors_owner_profile_idx        on vendors (owner_profile_id);

create index products_vendor_idx              on products (vendor_id) where status;
create index products_category_idx            on products (category_id);
create index products_stock_state_idx         on products (vendor_id, stock_state);
-- Backs the product search box (name / SKU / category).
create index products_name_trgm_idx           on products using gin (name gin_trgm_ops);

create index customers_area_idx               on customers (area_id);
create index customers_phone_idx              on customers (phone);

create index riders_area_idx                  on riders (area_id);
create index riders_availability_idx          on riders (availability) where status;

create index vehicles_state_idx               on vehicles (vehicle_state);
create index vehicles_current_rider_idx       on vehicles (current_rider_id);

create index orders_vendor_placed_idx         on orders (vendor_id, placed_at desc);
create index orders_customer_idx              on orders (customer_id);
create index orders_order_state_idx           on orders (vendor_id, order_state);
create index orders_payment_state_idx         on orders (payment_state);
create index orders_placed_at_idx             on orders (placed_at desc);

create index order_items_order_idx            on order_items (order_id);
create index order_items_product_idx          on order_items (product_id);
create index order_events_order_idx           on order_events (order_id, occurred_at);

create index deliveries_vendor_idx            on deliveries (vendor_id, requested_at desc);
create index deliveries_rider_idx             on deliveries (rider_id);
create index deliveries_state_idx             on deliveries (delivery_state);
create index deliveries_destination_area_idx  on deliveries (destination_area_id);
create index delivery_events_delivery_idx     on delivery_events (delivery_id, occurred_at);

create index payments_order_idx               on payments (order_id);
create index payouts_vendor_idx               on payouts (vendor_id, period_end desc);

-- The header bell only ever asks for one recipient's unread rows.
create index notifications_unread_idx
    on notifications (recipient_profile_id, created_at desc)
    where read_at is null;
create index notifications_recipient_idx      on notifications (recipient_profile_id, created_at desc);

create index activity_logs_created_at_idx     on activity_logs (created_at desc);


-- =============================================================================
--  14. updated_at triggers
-- =============================================================================
--  Applied by loop rather than 24 near-identical CREATE TRIGGER statements.

do $$
declare
    target_table text;
begin
    foreach target_table in array array[
        'profiles', 'service_areas', 'product_categories',
        'vendors', 'vendor_applications', 'products',
        'customers', 'customer_addresses',
        'riders', 'rider_applications', 'vehicles', 'rider_vehicle_assignments',
        'orders', 'order_items', 'order_events',
        'deliveries', 'delivery_events', 'delivery_reviews',
        'payments', 'payouts',
        'notifications', 'activity_logs', 'contact_messages', 'testimonials'
    ]
    loop
        execute format(
            'create trigger %I before update on %I
             for each row execute function set_updated_at()',
            target_table || '_set_updated_at',
            target_table
        );
    end loop;
end;
$$;
