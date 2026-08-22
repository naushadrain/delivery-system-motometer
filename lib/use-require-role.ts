"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { getStoredAuth } from "@/lib/auth-client";
import type { RoleName } from "@/lib/roles";

function subscribe() {
  // Stored auth only ever changes via full-page navigation (login/logout),
  // so there's nothing to subscribe to — this satisfies useSyncExternalStore's
  // API without a real event source.
  return () => {};
}

function getServerSnapshot() {
  return null;
}

/**
 * Client-side gate for dashboard pages: redirects to /login if there's no
 * stored session or the user's role isn't in `allowedRoles`. This is a UX
 * guard only — every API route still enforces its own role/permission check
 * server-side, which is the real boundary.
 */
export function useRequireRole(allowedRoles: RoleName[]) {
  const router = useRouter();

  const auth = useSyncExternalStore(subscribe, getStoredAuth, getServerSnapshot);
  const checked = auth !== null && allowedRoles.includes(auth.user.role);

  useEffect(() => {
    if (auth !== null && allowedRoles.includes(auth.user.role)) return;
    router.replace("/login");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth]);

  return { user: checked ? auth!.user : null, checked };
}
