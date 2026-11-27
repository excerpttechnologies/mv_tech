import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { recordVisit } from "@/lib/analytics";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isSecureRequest } from "@/lib/request";

/**
 * Page-view beacon from the public site. Identifies a browser by a random
 * anonymous id cookie (no personal data) to count unique visitors.
 */
const VID_COOKIE = "mvt_vid";
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|pingdom|monitor/i;
const VALID_ID = /^[a-f0-9-]{36}$/;

const done = () => new NextResponse(null, { status: 204 });

/** In development, say in the server terminal whether each visit was counted and, if not, why. */
const devLog = (msg: string) => {
  if (process.env.NODE_ENV !== "production") console.log(`[track] ${msg}`);
};

export async function POST(req: NextRequest) {
  let path = "";
  try {
    const body = (await req.json()) as { path?: unknown };
    path = typeof body.path === "string" ? body.path : "";
  } catch {
    return done();
  }
  path = path.split(/[?#]/)[0].slice(0, 200);
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) return done();

  if (!isDbConfigured()) return (devLog(`${path} not counted: no database configured`), done());
  if (BOT.test(req.headers.get("user-agent") ?? "")) return (devLog(`${path} not counted: looks like a bot / automated browser`), done());
  if (!rateLimit(`track:${clientIp(req.headers)}`, 120, 60_000).ok) return (devLog(`${path} not counted: too many requests`), done());
  // Visits from a browser signed in as admin are counted too (the owner asked for this).

  const existing = req.cookies.get(VID_COOKIE)?.value;
  const vid = existing && VALID_ID.test(existing) ? existing : randomUUID();

  try {
    await recordVisit(vid, path);
    devLog(`${path} counted`);
  } catch (err) {
    console.error("[track] could not record visit", err);
    return done(); // Analytics must never break the site.
  }

  const res = done();
  if (vid !== existing) {
    res.cookies.set(VID_COOKIE, vid, {
      httpOnly: true,
      secure: isSecureRequest(req.headers),
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}
