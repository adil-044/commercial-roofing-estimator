import { NextRequest, NextResponse } from "next/server";
import { getSettings, saveSettings } from "@/lib/store";

function authorized(req: NextRequest) {
  const pin = req.headers.get("x-admin-pin") || "";
  return pin === (process.env.ADMIN_PIN || "roof2026");
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, settings: getSettings() });
}

export async function PUT(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const settings = saveSettings(body);
  return NextResponse.json({ ok: true, settings });
}
