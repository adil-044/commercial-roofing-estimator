import { VISION_PROMPT, type RecommendedAction } from "./types";

export type VisionResult = {
  roof_type: string;
  visible_damage: string;
  estimated_life_years: number;
  recommended_action: RecommendedAction;
  summary: string;
  raw: string;
  demo: boolean;
};

function normalizeAction(v: string): RecommendedAction {
  const x = (v || "").toLowerCase();
  if (x.includes("recoat")) return "recoat";
  if (x.includes("replace")) return "replace";
  return "repair";
}

function parseJsonLoose(text: string): Partial<VisionResult> | null {
  try {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function demoVision(): VisionResult {
  const raw = JSON.stringify({
    roof_type: "TPO",
    visible_damage: "ponding near drains; minor seam wrinkling",
    estimated_life_years: 6,
    recommended_action: "recoat",
    summary:
      "Membrane looks like commercial TPO with ponding at low spots. Seams show wear but no open punctures in the frames provided. Recoat is the usual path if cores confirm insulation is dry.",
    note: "demo_fallback_no_llm_key",
  });
  return {
    roof_type: "TPO",
    visible_damage: "ponding near drains; minor seam wrinkling",
    estimated_life_years: 6,
    recommended_action: "recoat",
    summary:
      "Membrane looks like commercial TPO with ponding at low spots. Seams show wear but no open punctures in the frames provided. Recoat is the usual path if cores confirm insulation is dry.",
    raw,
    demo: true,
  };
}

export async function analyzeRoofPhotos(photoUrls: string[]): Promise<VisionResult> {
  const openAi = process.env.OPENAI_API_KEY;
  const openRouter = process.env.OPENROUTER_API_KEY;
  if (!openAi && !openRouter) return demoVision();

  const base = openRouter ? "https://openrouter.ai/api/v1" : "https://api.openai.com/v1";
  const key = openRouter || openAi!;
  const model =
    (openRouter ? process.env.OPENROUTER_MODEL : process.env.OPENAI_MODEL) ||
    (openRouter ? "openai/gpt-4o-mini" : "gpt-4o-mini");

  const content: Array<Record<string, unknown>> = [{ type: "text", text: VISION_PROMPT }];
  for (const url of photoUrls.slice(0, 3)) {
    // Support absolute http(s) or data URLs; local /uploads need absolute for remote APIs
    let imageUrl = url;
    if (url.startsWith("/")) {
      const origin = process.env.NEXT_PUBLIC_APP_URL || "http://127.0.0.1:3000";
      imageUrl = `${origin}${url}`;
    }
    content.push({ type: "image_url", image_url: { url: imageUrl } });
  }

  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(openRouter ? { "HTTP-Referer": "https://commercial-roofing-estimator.local", "X-Title": "Commercial Roofing Estimator" } : {}),
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [{ role: "user", content }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("LLM error", res.status, err);
    return { ...demoVision(), raw: `LLM_ERROR ${res.status}: ${err}` };
  }

  const data = await res.json();
  const raw = data.choices?.[0]?.message?.content || "";
  const parsed = parseJsonLoose(raw) || {};
  return {
    roof_type: String(parsed.roof_type || "other"),
    visible_damage: String(parsed.visible_damage || "unknown"),
    estimated_life_years: Number(parsed.estimated_life_years || 5),
    recommended_action: normalizeAction(String(parsed.recommended_action || "repair")),
    summary: String(parsed.summary || raw.slice(0, 400)),
    raw,
    demo: false,
  };
}
