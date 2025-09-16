import { NextResponse } from "next/server";
import { logRepo, type LogEntry } from "@/lib/db/logRepo";

// POST /api/logs
// Accepts a single log or an array of logs and persists them into Neon.
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const logs: LogEntry[] = Array.isArray(body) ? body : [body];

    // Basic normalization/sanitization
    const cleaned = logs.map((l) => ({
      level: (l.level === "error" ? "error" : "info") as "info" | "error",
      msg: String(l.msg ?? "") || "",
      meta: l.meta ?? null,
      duration_ms: typeof l.duration_ms === "number" ? Math.round(l.duration_ms) : null
    }));

    const inserted = await logRepo.bulkInsert(cleaned);
    return NextResponse.json({ ok: true, inserted });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}

// GET /api/logs?limit=50 — quick viewer for latest logs
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const limit = Number(searchParams.get("limit") || 50);
  try {
    const rows = await logRepo.recent(Math.min(Math.max(limit, 1), 200));
    return NextResponse.json({ ok: true, logs: rows });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || String(e) }, { status: 500 });
  }
}