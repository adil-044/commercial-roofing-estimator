import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { estimationSchema } from "@/lib/types";
import { getSettings, saveRequest, updateRequest } from "@/lib/store";
import { analyzeRoofPhotos } from "@/lib/vision";
import { buildOwnerEmail, buildProspectEmail, calcPriceBand } from "@/lib/pricing-email";
import { sendEmail } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const parsed = estimationSchema.safeParse({
      company_name: form.get("company_name"),
      email: form.get("email"),
      square_footage: form.get("square_footage"),
      zip_code: form.get("zip_code"),
    });
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues.map((i) => i.message).join("; ") },
        { status: 400 },
      );
    }

    const files = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length < 1) {
      return NextResponse.json({ ok: false, error: "At least one photo required" }, { status: 400 });
    }
    if (files.length > 3) {
      return NextResponse.json({ ok: false, error: "Max 3 photos" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    fs.mkdirSync(uploadDir, { recursive: true });
    const photo_urls: string[] = [];
    const dataUrls: string[] = [];

    for (const file of files) {
      const buf = Buffer.from(await file.arrayBuffer());
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
      const name = `${Date.now()}_${randomUUID().slice(0, 8)}.${ext}`;
      fs.writeFileSync(path.join(uploadDir, name), buf);
      photo_urls.push(`/uploads/${name}`);
      const mime = file.type || "image/jpeg";
      dataUrls.push(`data:${mime};base64,${buf.toString("base64")}`);
    }

    // Prefer data URLs for vision APIs (works without public URL)
    const vision = await analyzeRoofPhotos(dataUrls);
    if (!vision.is_roof_photo) {
      // Clean rejected uploads so we don't keep face photos
      for (const rel of photo_urls) {
        const fp = path.join(process.cwd(), "public", rel.replace(/^\//, ""));
        try {
          fs.unlinkSync(fp);
        } catch {
          /* ignore */
        }
      }
      return NextResponse.json(
        {
          ok: false,
          error:
            vision.rejection_reason ||
            "Photos must show a commercial roof — faces and unrelated images are rejected.",
          code: "NOT_ROOF_PHOTO",
        },
        { status: 400 },
      );
    }

    const settings = getSettings();
    const band = calcPriceBand(vision.recommended_action, parsed.data.square_footage, settings);

    const row = saveRequest({
      company_name: parsed.data.company_name,
      email: parsed.data.email,
      square_footage: parsed.data.square_footage,
      zip_code: parsed.data.zip_code,
      photo_urls,
      ai_output_raw: vision.raw,
      roof_type: vision.roof_type,
      visible_damage: vision.visible_damage,
      estimated_life_years: vision.estimated_life_years,
      recommended_action: vision.recommended_action,
      price_band_low: band.low,
      price_band_high: band.high,
      email_sent: false,
      email_sent_at: null,
      contractor_notified: false,
      contractor_notified_at: null,
    });

    const prospect = buildProspectEmail({
      company: row.company_name,
      roof_type: row.roof_type,
      visible_damage: row.visible_damage,
      estimated_life_years: row.estimated_life_years,
      recommended_action: row.recommended_action,
      summary: vision.summary,
      price_low: row.price_band_low,
      price_high: row.price_band_high,
      booking_url: settings.booking_url,
    });

    const owner = buildOwnerEmail({
      company: row.company_name,
      email: row.email,
      sqft: row.square_footage,
      zip: row.zip_code,
      action: row.recommended_action,
      roof_type: row.roof_type,
      damage: row.visible_damage,
      life: row.estimated_life_years,
      price_low: row.price_band_low,
      price_high: row.price_band_high,
      summary: vision.summary,
      id: row.id,
    });

    // Prospect email + CC owner in one send when possible
    const mail = await sendEmail({
      to: row.email,
      cc: settings.owner_email,
      subject: prospect.subject,
      text: prospect.text,
      html: prospect.html,
    });

    // If CC failed path or draft — also log owner-only copy
    if (!mail.ok) {
      await sendEmail({
        to: settings.owner_email,
        subject: owner.subject,
        text: owner.text,
        html: owner.html,
      });
    } else if (mail.draft) {
      await sendEmail({
        to: settings.owner_email,
        subject: owner.subject,
        text: owner.text,
        html: owner.html,
      });
    }

    const now = new Date().toISOString();
    updateRequest(row.id, {
      email_sent: mail.ok,
      email_sent_at: mail.ok ? now : null,
      contractor_notified: true,
      contractor_notified_at: now,
    });

    return NextResponse.json({
      ok: true,
      id: row.id,
      demo_vision: vision.demo,
      email_draft: !!mail.draft,
      recommended_action: row.recommended_action,
      price_band: { low: row.price_band_low, high: row.price_band_high },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : "Server error" },
      { status: 500 },
    );
  }
}
