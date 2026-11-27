import { Readable } from "node:stream";
import { openPublicMedia } from "@/lib/media";

const toWeb = (s: NodeJS.ReadableStream) => Readable.toWeb(s as Readable) as ReadableStream<Uint8Array>;

/**
 * Public images and videos uploaded from the admin panel. Ids are immutable,
 * so cache hard. Byte ranges are supported so videos can stream and seek
 * (Safari will not play a video without them).
 */
export async function GET(req: Request, ctx: RouteContext<"/api/media/[id]">) {
  const { id } = await ctx.params;
  try {
    const file = await openPublicMedia(id);
    if (!file) return new Response("Not found", { status: 404 });
    const headers = {
      "Content-Type": file.contentType,
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    };

    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
    if (range && (range[1] || range[2])) {
      let start: number;
      let end: number;
      if (range[1]) {
        start = Number(range[1]);
        end = range[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1;
      } else {
        // "bytes=-500" = the last 500 bytes
        start = Math.max(file.size - Number(range[2]), 0);
        end = file.size - 1;
      }
      if (start > end || start >= file.size) {
        return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${file.size}` } });
      }
      return new Response(toWeb(file.stream(start, end)), {
        status: 206,
        headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${file.size}`, "Content-Length": String(end - start + 1) },
      });
    }

    return new Response(toWeb(file.stream()), { headers: { ...headers, "Content-Length": String(file.size) } });
  } catch (err) {
    console.error("[media] read failed", err);
    return new Response("Unavailable", { status: 503 });
  }
}
