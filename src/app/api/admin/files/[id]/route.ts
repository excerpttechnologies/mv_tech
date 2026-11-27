import { getAdmin } from "@/lib/auth";
import { readFile } from "@/lib/media";

/** Resume/CV download, only for a signed-in admin. */
export async function GET(_req: Request, ctx: RouteContext<"/api/admin/files/[id]">) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const { id } = await ctx.params;
  const file = await readFile(id, "resume");
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Length": String(file.data.length),
      "Content-Disposition": `attachment; filename="${file.filename.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
