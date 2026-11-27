import "server-only";

import prisma from "@/lib/dbconnect";

export async function getVendorRiders(vendorId: string) {
    return prisma.$queryRaw<{
        id: string;
        name: string;
        phone: string | null;
        area: string | null;
        availability: string;
        registrations: string | null;
        deliveries: number;
    }[]>`
        select r.id, u.name, u.phone, r.area, r.availability,
               vehicles.registrations, coalesce(orders.deliveries, 0) as deliveries
        from vendor_riders r
        join users u on u.id = r.user_id and u."isActive" and u."deletedAt" is null
        join roles role on role.id = u."roleId" and role.name = 'RIDER'
        left join (
            select rider_id, string_agg(registration_number, ', ' order by registration_number) as registrations
            from vendor_vehicles
            where vendor_id = ${vendorId} and status and state <> 'inactive'
            group by rider_id
        ) vehicles on vehicles.rider_id = r.id
        left join (
            select rider_id, count(*)::int as deliveries
            from vendor_orders
            where vendor_id = ${vendorId} and status and requires_delivery and order_status = 'DELIVERED'
            group by rider_id
        ) orders on orders.rider_id = r.id
        where r.vendor_id = ${vendorId} and r.status
        order by lower(u.name), r.id
    `;
}

export async function getVendorVehicles(vendorId: string) {
    return prisma.$queryRaw<{
        id: string;
        number: string;
        type: "BIKE" | "VAN";
        capacity: number | null;
        state: string;
        rider: string | null;
        lastService: string | null;
    }[]>`
        select v.id, v.registration_number as number, v.vehicle_type as type, v.capacity_kg as capacity,
               v.state, u.name as rider, to_char(v.last_service_on, 'YYYY-MM-DD') as "lastService"
        from vendor_vehicles v
        left join vendor_riders r on r.vendor_id = v.vendor_id and r.id = v.rider_id and r.status
        left join (
            select u.id, u.name
            from users u join roles role on role.id = u."roleId" and role.name = 'RIDER'
            where u."isActive" and u."deletedAt" is null
        ) u on u.id = r.user_id
        where v.vendor_id = ${vendorId} and v.status
        order by v.registration_number, v.id
    `;
}

export function fleetStatus(value: string) {
    return value.split("_").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
}
