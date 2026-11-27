import { SignJWT, jwtVerify } from "jose";

/**
 * Stateless admin session: a signed JWT stored in an httpOnly cookie.
 * Kept free of Node-only imports so it can also run in proxy.ts.
 */
export const SESSION_COOKIE = "mvt_admin";
export const SESSION_MAX_AGE = 60 * 60 * 12; // 12 hours

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set in .env and be at least 32 characters long.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(email: string) {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email.toLowerCase())
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

/** Returns the admin email for a valid token, otherwise null. */
export async function verifySessionToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    // Changing ADMIN_EMAIL in .env invalidates existing sessions.
    if (payload.role !== "admin" || !admin || payload.sub !== admin) return null;
    return payload.sub;
  } catch {
    return null;
  }
}
