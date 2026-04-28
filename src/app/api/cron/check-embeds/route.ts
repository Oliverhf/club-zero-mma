import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { runEmbedHealthBatch } from "@/lib/embed-health-batch";

/**
 * Scheduled embed checks. Set CRON_SECRET in env and call:
 * GET /api/cron/check-embeds?limit=40
 * Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const url = new URL(req.url);
  const authorized =
    !!secret &&
    (req.headers.get("authorization") === `Bearer ${secret}` ||
      url.searchParams.get("secret") === secret);
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rawLimit = url.searchParams.get("limit");
  const limit = Math.min(80, Math.max(1, Number(rawLimit) || 40));

  const result = await runEmbedHealthBatch(limit);
  revalidatePath("/");
  revalidatePath("/admin");

  return NextResponse.json({ ok: true, ...result });
}
