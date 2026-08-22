// Zero-dependency constants shared between Node route handlers and the
// Edge middleware — keep this file free of imports so it stays safe to pull
// into either runtime.
export const AUTH_COOKIE_NAME = "auth_session";
export const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days, matches the JWT TTL
