create table if not exists vendor_notifications (
    id text primary key,
    vendor_id text not null references vendors(id) on delete cascade,
    category text not null check (category in ('ORDERS', 'DELIVERIES', 'PAYMENTS', 'SYSTEM')),
    title text not null,
    description text not null,
    is_read boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create index if not exists vendor_notifications_vendor_created_idx
    on vendor_notifications (vendor_id, created_at desc);

create index if not exists vendor_notifications_vendor_unread_idx
    on vendor_notifications (vendor_id, is_read) where not is_read;
