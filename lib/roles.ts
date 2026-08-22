export const ROLE_NAMES = ["SUPER_ADMIN", "VENDOR", "RIDER", "CUSTOMER"] as const;

export type RoleName = (typeof ROLE_NAMES)[number];

export function isRoleName(value: string): value is RoleName {
  return (ROLE_NAMES as readonly string[]).includes(value);
}
