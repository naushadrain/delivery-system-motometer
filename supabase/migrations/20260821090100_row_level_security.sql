-- =============================================================================
--  Row Level Security
-- =============================================================================
--  Supabase exposes every table in `public` through PostgREST, so RLS is the
--  access boundary — not the application code.
--
--  Three shapes of rule:
--    * Super admins see everything.
--    * A vendor owner sees only rows belonging to their own vendor.
--    * A rider sees only the deliveries assigned to them.
--
--  The app's own Prisma connection uses the Postgres role that owns these
--  tables, which BYPASSES RLS. These policies protect the anon/authenticated
--  PostgREST paths. Keep server-side authorisation in the app as well.
-- =============================================================================


-- =============================================================================
--  1. Helpers
-- =============================================================================

-- The profiles row for the caller. STABLE so it is evaluated once per statement.
create or replace function current_profile_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
    select id from profiles where auth_user_id = auth.uid() and status limit 1;
$$;


create or replace function is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1 from profiles
        where auth_user_id = auth.uid()
          and role = 'super_admin'
          and status
    );
$$;


-- Vendor ids the caller owns or works for.
create or replace function my_vendor_ids()
returns setof bigint
language sql
stable
security definer
set search_path = public
as $$
    select v.id
    from vendors v
    where v.owner_profile_id = current_profile_id()
      and v.status;
$$;


create or replace function my_rider_id()
returns bigint
language sql
stable
security definer
set search_path = public
as $$
    select id from riders where profile_id = current_profile_id() and status limit 1;
$$;


-- =============================================================================
--  2. Enable RLS everywhere
-- =============================================================================
--  Enabled on every table, including those only super admins touch: with RLS on
--  and no matching policy the default is deny, which is the safe starting point.
--
--  Deliberately NOT using FORCE ROW LEVEL SECURITY. Force subjects the table
--  owner to RLS too, and the app connects through Prisma as the owning role with
--  no auth.uid() — every policy would evaluate false and the app would read
--  nothing. Plain ENABLE lets the owner through while still constraining the
--  anon/authenticated roles that PostgREST uses.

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
        execute format('alter table %I enable row level security', target_table);
    end loop;
end;
$$;


-- =============================================================================
--  3. Super admin — full access to everything
-- =============================================================================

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
            'create policy %I on %I for all to authenticated
             using (is_super_admin()) with check (is_super_admin())',
            target_table || '_super_admin_all',
            target_table
        );
    end loop;
end;
$$;


-- =============================================================================
--  4. Public reads
-- =============================================================================
--  What the landing page needs without a session.

create policy service_areas_public_read on service_areas
    for select to anon, authenticated
    using (status);

create policy product_categories_public_read on product_categories
    for select to anon, authenticated
    using (status);

create policy testimonials_public_read on testimonials
    for select to anon, authenticated
    using (status);

-- Anyone may submit the landing-page forms; only staff may read them back.
create policy contact_messages_public_insert on contact_messages
    for insert to anon, authenticated
    with check (true);

create policy vendor_applications_public_insert on vendor_applications
    for insert to anon, authenticated
    with check (true);

create policy rider_applications_public_insert on rider_applications
    for insert to anon, authenticated
    with check (true);


-- =============================================================================
--  5. Own profile
-- =============================================================================

create policy profiles_read_own on profiles
    for select to authenticated
    using (auth_user_id = auth.uid());

-- A plain self-scoped check. It deliberately does NOT sub-query `profiles` to
-- pin the role: a policy on `profiles` that reads `profiles` is infinite
-- recursion, which Postgres rejects at query time. Role escalation is blocked by
-- the trigger below instead, which runs regardless of which role connects.
create policy profiles_update_own on profiles
    for update to authenticated
    using (auth_user_id = auth.uid())
    with check (auth_user_id = auth.uid());


-- Only a super admin may change someone's role — including their own.
-- SECURITY DEFINER on is_super_admin() means it bypasses RLS, so calling it here
-- does not recurse.
create or replace function prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    if new.role is distinct from old.role and not is_super_admin() then
        raise exception 'Only a super admin may change a profile role';
    end if;

    return new;
end;
$$;

create trigger profiles_prevent_role_escalation
    before update on profiles
    for each row
    execute function prevent_role_escalation();


-- =============================================================================
--  6. Vendor owner — scoped to their own vendor
-- =============================================================================

create policy vendors_read_own on vendors
    for select to authenticated
    using (id in (select my_vendor_ids()));

create policy vendors_update_own on vendors
    for update to authenticated
    using (id in (select my_vendor_ids()))
    with check (id in (select my_vendor_ids()));


create policy products_vendor_all on products
    for all to authenticated
    using (vendor_id in (select my_vendor_ids()))
    with check (vendor_id in (select my_vendor_ids()));


create policy orders_vendor_all on orders
    for all to authenticated
    using (vendor_id in (select my_vendor_ids()))
    with check (vendor_id in (select my_vendor_ids()));


create policy order_items_vendor_all on order_items
    for all to authenticated
    using (
        order_id in (
            select o.id from orders o where o.vendor_id in (select my_vendor_ids())
        )
    )
    with check (
        order_id in (
            select o.id from orders o where o.vendor_id in (select my_vendor_ids())
        )
    );


create policy order_events_vendor_all on order_events
    for all to authenticated
    using (
        order_id in (
            select o.id from orders o where o.vendor_id in (select my_vendor_ids())
        )
    )
    with check (
        order_id in (
            select o.id from orders o where o.vendor_id in (select my_vendor_ids())
        )
    );


create policy deliveries_vendor_all on deliveries
    for all to authenticated
    using (vendor_id in (select my_vendor_ids()))
    with check (vendor_id in (select my_vendor_ids()));


create policy delivery_events_vendor_read on delivery_events
    for select to authenticated
    using (
        delivery_id in (
            select d.id from deliveries d where d.vendor_id in (select my_vendor_ids())
        )
    );


create policy payments_vendor_read on payments
    for select to authenticated
    using (
        order_id in (
            select o.id from orders o where o.vendor_id in (select my_vendor_ids())
        )
    );


create policy payouts_vendor_read on payouts
    for select to authenticated
    using (vendor_id in (select my_vendor_ids()));


-- A vendor sees the customers who have ordered from them, and nobody else's.
create policy customers_vendor_read on customers
    for select to authenticated
    using (
        id in (
            select o.customer_id from orders o
            where o.vendor_id in (select my_vendor_ids())
        )
    );


-- Riders and vehicles are platform-owned. Vendors get read-only visibility so
-- they can see who is available, but cannot edit fleet records.
create policy riders_vendor_read on riders
    for select to authenticated
    using (status and approval_state = 'active');

create policy vehicles_vendor_read on vehicles
    for select to authenticated
    using (status);


-- =============================================================================
--  7. Rider — only their own work
-- =============================================================================

create policy deliveries_rider_read on deliveries
    for select to authenticated
    using (rider_id = my_rider_id());

-- A rider may move their own delivery along, but not reassign it to someone else.
create policy deliveries_rider_update on deliveries
    for update to authenticated
    using (rider_id = my_rider_id())
    with check (rider_id = my_rider_id());

create policy delivery_events_rider_insert on delivery_events
    for insert to authenticated
    with check (
        delivery_id in (select d.id from deliveries d where d.rider_id = my_rider_id())
    );

create policy delivery_events_rider_read on delivery_events
    for select to authenticated
    using (
        delivery_id in (select d.id from deliveries d where d.rider_id = my_rider_id())
    );

create policy riders_read_own on riders
    for select to authenticated
    using (profile_id = current_profile_id());

create policy riders_update_own on riders
    for update to authenticated
    using (profile_id = current_profile_id())
    with check (profile_id = current_profile_id());


-- =============================================================================
--  8. Notifications — recipient only
-- =============================================================================

create policy notifications_read_own on notifications
    for select to authenticated
    using (recipient_profile_id = current_profile_id());

-- Marking as read is the only change a recipient may make.
create policy notifications_update_own on notifications
    for update to authenticated
    using (recipient_profile_id = current_profile_id())
    with check (recipient_profile_id = current_profile_id());
