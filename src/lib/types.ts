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

export const VISION_PROMPT = `You're a commercial roofing estimator. Analyze the roof photo(s).
Return ONLY valid JSON with these keys:
{
  "roof_type": "TPO|EPDM|metal|modified bitumen|built-up|other",
  "visible_damage": "ponding|blisters|seam separation|punctures|none|mixed — brief detail",
  "estimated_life_years": number,
  "recommended_action": "repair|recoat|replace",
  "summary": "2-3 sentences of what you see for the building owner"
}`;
