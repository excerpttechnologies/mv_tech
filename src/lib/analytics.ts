import "server-only";
import { connectDb } from "./db";
import { DailyPageModel, DailyVisitModel, VisitorModel } from "./models";

/**
 * Privacy-friendly visitor analytics: a random anonymous id in a cookie, daily
 * counters in MongoDB. No IP addresses or personal data are stored.
 */

const TZ = "Asia/Kolkata";

/** Calendar day (YYYY-MM-DD) in India time. */
export const dayKey = (d: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** The last `n` day keys, oldest first, ending today. */
function lastDays(n: number) {
  const days: string[] = [];
  const now = Date.now();
  for (let i = n - 1; i >= 0; i--) days.push(dayKey(new Date(now - i * 86_400_000)));
  return days;
}

/**
 * Two identical upserts at the same moment can both try to insert and one then
 * fails with a duplicate-key error (E11000). Retrying once turns it into an update.
 */
async function upsertRetry(op: () => Promise<unknown>) {
  try {
    await op();
  } catch (err) {
    if ((err as { code?: number }).code !== 11000) throw err;
    await op();
  }
}

export async function recordVisit(vid: string, path: string) {
  await connectDb();
  const day = dayKey();
  const now = new Date();
  await Promise.all([
    upsertRetry(() =>
      VisitorModel.updateOne({ _id: vid }, { $setOnInsert: { firstSeen: now }, $set: { lastSeen: now } }, { upsert: true }),
    ),
    upsertRetry(() =>
      DailyVisitModel.updateOne({ day, vid }, { $inc: { views: 1 }, $setOnInsert: { createdAt: now } }, { upsert: true }),
    ),
    upsertRetry(() =>
      DailyPageModel.updateOne({ day, path }, { $inc: { views: 1 }, $setOnInsert: { createdAt: now } }, { upsert: true }),
    ),
  ]);
}

export type DailyPoint = { day: string; visitors: number; views: number };

export type VisitStats = {
  today: { visitors: number; views: number };
  /** trackedDays: days in the period since the first recorded visit (for honest averages). */
  period: { visitors: number; views: number; days: number; trackedDays: number };
  allTimeVisitors: number;
  daily: DailyPoint[];
  topPages: { path: string; views: number }[];
};

export async function getVisitStats(days = 30): Promise<VisitStats> {
  await connectDb();
  const range = lastDays(days);
  const from = range[0];
  const today = range[range.length - 1];

  const [dailyAgg, periodVisitors, allTimeVisitors, topPages] = await Promise.all([
    DailyVisitModel.aggregate<{ _id: string; visitors: number; views: number }>([
      { $match: { day: { $gte: from } } },
      { $group: { _id: "$day", visitors: { $sum: 1 }, views: { $sum: "$views" } } },
    ]),
    DailyVisitModel.aggregate<{ n: number }>([
      { $match: { day: { $gte: from } } },
      { $group: { _id: "$vid" } },
      { $count: "n" },
    ]),
    VisitorModel.estimatedDocumentCount(),
    DailyPageModel.aggregate<{ _id: string; views: number }>([
      { $match: { day: { $gte: from } } },
      { $group: { _id: "$path", views: { $sum: "$views" } } },
      { $sort: { views: -1 } },
      { $limit: 500 }, // grouped into website sections on the dashboard
    ]),
  ]);

  const byDay = new Map(dailyAgg.map((d) => [d._id, d]));
  // Every day in the range, including days with no visits (zero, not a gap).
  const daily = range.map((day) => ({
    day,
    visitors: byDay.get(day)?.visitors ?? 0,
    views: byDay.get(day)?.views ?? 0,
  }));

  // Days since tracking began (within the period), so averages aren't diluted by
  // days before the site started recording visits.
  const firstActive = daily.findIndex((d) => d.views > 0);
  const trackedDays = firstActive === -1 ? 0 : daily.length - firstActive;

  return {
    today: { visitors: byDay.get(today)?.visitors ?? 0, views: byDay.get(today)?.views ?? 0 },
    period: {
      visitors: periodVisitors[0]?.n ?? 0,
      views: daily.reduce((sum, d) => sum + d.views, 0),
      days,
      trackedDays,
    },
    allTimeVisitors,
    daily,
    topPages: topPages.map((p) => ({ path: p._id, views: p.views })),
  };
}
