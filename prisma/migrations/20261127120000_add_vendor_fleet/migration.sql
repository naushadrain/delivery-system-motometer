begin;

create table vendor_riders (
    id text primary key default gen_random_uuid()::text,
    vendor_id text not null references vendors(id) on delete restrict,
    user_id text not null references users(id) on delete restrict,
    area text,
    availability text not null default 'offline' check (availability in ('available', 'on_delivery', 'offline')),
    status boolean not null default true,
    unique (vendor_id, id),
    unique (vendor_id, user_id)
);

create table vendor_vehicles (
    id text primary key default gen_random_uuid()::text,
    vendor_id text not null references vendors(id) on delete restrict,
    rider_id text,
    registration_number text not null check (btrim(registration_number) <> ''),
    vehicle_type text not null check (vehicle_type in ('BIKE', 'VAN')),
    capacity_kg integer check (capacity_kg > 0),
    state text not null default 'available' check (state in ('available', 'assigned', 'on_delivery', 'maintenance', 'inactive')),
    last_service_on date,
    status boolean not null default true,
    unique (vendor_id, id),
    unique (vendor_id, registration_number),
    foreign key (vendor_id, rider_id) references vendor_riders(vendor_id, id) on delete restrict
);

alter table vendor_orders
    add column rider_id text,
    add column vehicle_id text,
    add foreign key (vendor_id, rider_id) references vendor_riders(vendor_id, id) on delete restrict,
    add foreign key (vendor_id, vehicle_id) references vendor_vehicles(vendor_id, id) on delete restrict;

create index vendor_orders_vendor_rider_idx on vendor_orders (vendor_id, rider_id) where status and requires_delivery and rider_id is not null;
create index vendor_vehicles_vendor_rider_idx on vendor_vehicles (vendor_id, rider_id) where status and rider_id is not null;

commit;
