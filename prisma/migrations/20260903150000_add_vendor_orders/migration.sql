create table if not exists vendor_orders (
    id text primary key,
    order_number text not null unique,
    vendor_id text not null references vendors(id) on delete restrict,
    customer_name text not null,
    customer_phone text not null,
    customer_email text,
    payment_method text not null,
    payment_status text not null,
    order_status text not null default 'PENDING',
    requires_delivery boolean not null default true,
    vehicle_type text,
    subtotal integer not null,
    order_discount integer not null default 0,
    delivery_charge integer not null default 0,
    total integer not null,
    pickup_address text not null,
    pickup_latitude numeric(9, 6),
    pickup_longitude numeric(9, 6),
    delivery_address text,
    delivery_latitude numeric(9, 6),
    delivery_longitude numeric(9, 6),
    notes text,
    status boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint vendor_orders_payment_method_check check (payment_method in ('COD', 'ONLINE', 'CASH_STORE')),
    constraint vendor_orders_payment_status_check check (payment_status in ('PENDING', 'PAID')),
    constraint vendor_orders_status_check check (order_status in ('PENDING', 'PROCESSING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')),
    constraint vendor_orders_vehicle_check check (vehicle_type is null or vehicle_type in ('BIKE', 'VAN'))
);

create table if not exists vendor_order_items (
    id text primary key,
    order_id text not null references vendor_orders(id) on delete cascade,
    product_reference text not null,
    product_name text not null,
    sku text not null,
    unit_price integer not null,
    quantity integer not null check (quantity > 0),
    discount integer not null default 0 check (discount >= 0),
    line_total integer not null,
    status boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists vendor_orders_vendor_created_idx on vendor_orders (vendor_id, created_at desc);
create index if not exists vendor_order_items_order_idx on vendor_order_items (order_id);
