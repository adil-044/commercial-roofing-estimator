import { NextRequest, NextResponse } from "next/server";
import { listRequests, getRequest } from "@/lib/store";
import { ACTIONS } from "@/lib/types";

export async function GET(req: NextRequest) {
  const pin = req.headers.get("x-admin-pin") || req.nextUrl.searchParams.get("pin") || "";
  if (pin !== (process.env.ADMIN_PIN || "roof2026")) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (id) {
    const row = getRequest(id);
    if (!row) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true, request: row });
  }
  const action = req.nextUrl.searchParams.get("action");
  let rows = listRequests();
  if (action && (ACTIONS as readonly string[]).includes(action)) {
    rows = rows.filter((r) => r.recommended_action === action);
  }
  return NextResponse.json({ ok: true, requests: rows });
}
