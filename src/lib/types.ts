import { z } from "zod";

export const ACTIONS = ["repair", "recoat", "replace"] as const;
export type RecommendedAction = (typeof ACTIONS)[number];

export const estimationSchema = z.object({
  company_name: z.string().min(1, "Company name required"),
  email: z.string().email("Valid email required"),
  square_footage: z.coerce.number().positive("Square footage must be positive"),
  zip_code: z.string().min(3, "Zip / postal code required"),
});

export type EstimationInput = z.infer<typeof estimationSchema>;

export type EstimationRequest = {
  id: string;
  company_name: string;
  email: string;
  square_footage: number;
  zip_code: string;
  photo_urls: string[];
  ai_output_raw: string;
  roof_type: string;
  visible_damage: string;
  estimated_life_years: number;
  recommended_action: RecommendedAction;
  price_band_low: number;
  price_band_high: number;
  email_sent: boolean;
  email_sent_at: string | null;
  contractor_notified: boolean;
  contractor_notified_at: string | null;
  created_at: string;
};

export type AppSettings = {
  owner_email: string;
  booking_url: string;
  pricing: {
    repair: { low: number; high: number };
    recoat: { low: number; high: number };
    replace: { low: number; high: number };
  };
};

export const DEFAULT_SETTINGS: AppSettings = {
  owner_email: process.env.OWNER_EMAIL || "khatriadil044@gmail.com",
  booking_url: process.env.BOOKING_URL || "https://calendly.com/uptisement/30min",
  pricing: {
    repair: { low: 3, high: 8 },
    recoat: { low: 4, high: 12 },
    replace: { low: 8, high: 20 },
  },
};

export const VISION_PROMPT = `You are a commercial roofing photo gate + estimator.

STEP 1 — GATE (mandatory):
Decide if the image(s) clearly show a commercial / flat / low-slope building ROOF (membrane, metal panels, built-up, rooftop equipment, seams, drains, parapets).

Set is_roof_photo=false if ANY of these dominate the photos:
- human face, selfie, portrait, person as main subject
- indoor room, office, warehouse floor (not looking at roof)
- car, food, screenshot, meme, document, random object
- ground-level wall/siding only with no roof surface visible
- too blurry / dark / tiny to identify a roof surface

If is_roof_photo=false, still return JSON but leave roof estimate fields empty/null and explain in rejection_reason.

STEP 2 — only if is_roof_photo=true:
Identify roof type, visible damage, remaining life, recommended action.

Return ONLY valid JSON:
{
  "is_roof_photo": true|false,
  "rejection_reason": "short reason if false, else empty string",
  "roof_type": "TPO|EPDM|metal|modified bitumen|built-up|other|",
  "visible_damage": "ponding|blisters|seam separation|punctures|none|mixed — brief detail, or empty",
  "estimated_life_years": number_or_0,
  "recommended_action": "repair|recoat|replace|",
  "summary": "2-3 sentences for the building owner if roof photo, else empty"
}`;
