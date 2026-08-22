import pg from "pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";

const RESOURCES = [
  "vendors",
  "riders",
  "vehicles",
  "products",
  "customers",
  "orders",
  "deliveries",
  "notifications",
  "reports",
  "settings",
  "users",
];

const ACTIONS = ["create", "read", "update", "delete"];

const ALL_PERMISSIONS = RESOURCES.flatMap((resource) =>
  ACTIONS.map((action) => ({
    name: `${resource}:${action}`,
    resource,
    action,
  })),
);

const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ALL_PERMISSIONS.map((p) => p.name),
  VENDOR: [
    "products:create",
    "products:read",
    "products:update",
    "products:delete",
    "orders:read",
    "orders:update",
    "customers:read",
    "deliveries:create",
    "deliveries:read",
    "deliveries:update",
    "riders:read",
    "vehicles:read",
    "reports:read",
    "notifications:read",
    "notifications:update",
    "settings:read",
    "settings:update",
  ],
  RIDER: [
    "deliveries:read",
    "deliveries:update",
    "vehicles:read",
    "notifications:read",
    "notifications:update",
    "settings:read",
    "settings:update",
  ],
  CUSTOMER: [
    "orders:create",
    "orders:read",
    "deliveries:read",
    "notifications:read",
    "settings:read",
    "settings:update",
  ],
};

const ROLE_DESCRIPTIONS = {
  SUPER_ADMIN: "Full platform access across all vendors, riders and operations.",
  VENDOR: "Manages their own products, orders, customers and delivery requests.",
  RIDER: "Handles assigned deliveries and their own profile.",
  CUSTOMER: "Places orders and tracks their own deliveries.",
};

const SUPER_ADMIN_EMAIL = "admin@motometer.com";
const SUPER_ADMIN_PASSWORD = "AdminPass123!";

async function main() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();

  try {
    await client.query("BEGIN");

    const permissionIds = new Map();
    for (const perm of ALL_PERMISSIONS) {
      const res = await client.query(
        `INSERT INTO permissions (id, name, resource, action, description, "createdAt")
         VALUES ($1, $2, $3, $4, $5, now())
         ON CONFLICT (name) DO UPDATE SET resource = EXCLUDED.resource, action = EXCLUDED.action
         RETURNING id`,
        [randomUUID(), perm.name, perm.resource, perm.action, `${perm.action} ${perm.resource}`],
      );
      permissionIds.set(perm.name, res.rows[0].id);
    }
    console.log(`Seeded ${permissionIds.size} permissions.`);

    const roleIds = new Map();
    for (const roleName of Object.keys(ROLE_PERMISSIONS)) {
      const res = await client.query(
        `INSERT INTO roles (id, name, description, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, now(), now())
         ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
         RETURNING id`,
        [randomUUID(), roleName, ROLE_DESCRIPTIONS[roleName]],
      );
      roleIds.set(roleName, res.rows[0].id);
    }
    console.log(`Seeded ${roleIds.size} roles.`);

    let linkCount = 0;
    for (const [roleName, permissionNames] of Object.entries(ROLE_PERMISSIONS)) {
      const roleId = roleIds.get(roleName);
      for (const permName of permissionNames) {
        const permissionId = permissionIds.get(permName);
        await client.query(
          `INSERT INTO role_permissions ("roleId", "permissionId", "createdAt")
           VALUES ($1, $2, now())
           ON CONFLICT ("roleId", "permissionId") DO NOTHING`,
          [roleId, permissionId],
        );
        linkCount += 1;
      }
    }
    console.log(`Linked ${linkCount} role-permission pairs.`);

    const superAdminRoleId = roleIds.get("SUPER_ADMIN");
    const passwordHash = await bcrypt.hash(SUPER_ADMIN_PASSWORD, 10);

    await client.query(
      `INSERT INTO users (id, name, email, password, "roleId", "isActive", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5, true, now(), now())
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password, "roleId" = EXCLUDED."roleId"`,
      [randomUUID(), "Super Admin", SUPER_ADMIN_EMAIL, passwordHash, superAdminRoleId],
    );
    console.log(`Seeded super admin: ${SUPER_ADMIN_EMAIL} / ${SUPER_ADMIN_PASSWORD}`);

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
