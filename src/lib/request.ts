import "server-only";

/**
 * Whether the visitor reached the site over HTTPS, so cookies can be marked
 * `Secure` only when that actually works. Hard-coding Secure in production
 * breaks admin login on a VPS served over plain http (e.g. by IP before SSL
 * is set up): the browser silently drops the cookie and login loops.
 *
 * Order: COOKIE_SECURE env override, then the reverse proxy's
 * X-Forwarded-Proto, then the request's Origin header.
 */
export function isSecureRequest(headers: Headers) {
  const override = process.env.COOKIE_SECURE?.trim().toLowerCase();
  if (override === "true") return true;
  if (override === "false") return false;

  const proto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (proto) return proto === "https";

  const origin = headers.get("origin");
  if (origin) return origin.toLowerCase().startsWith("https://");

  return false;
}
