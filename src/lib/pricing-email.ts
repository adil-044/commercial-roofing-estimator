import type { AppSettings, RecommendedAction } from "./types";

export function calcPriceBand(
  action: RecommendedAction,
  sqft: number,
  settings: AppSettings,
) {
  const band = settings.pricing[action];
  return {
    low: Math.round(band.low * sqft),
    high: Math.round(band.high * sqft),
  };
}

export function formatUsd(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function buildProspectEmail(opts: {
  company: string;
  roof_type: string;
  visible_damage: string;
  estimated_life_years: number;
  recommended_action: string;
  summary: string;
  price_low: number;
  price_high: number;
  booking_url: string;
}) {
  const action = opts.recommended_action;
  const p1 = `Hi ${opts.company} team — thanks for the photos. ${opts.summary || `We reviewed your roof imagery and see a ${opts.roof_type} system with ${opts.visible_damage}.`}`;
  const p2 = `Recommended action: ${action}. Remaining life looks around ${opts.estimated_life_years} years based on what is visible. That drives whether we lean repair, recoat, or full replace — and keeps you from overspending on the wrong scope.`;
  const p3 = `Ballpark for planning (not a final bid): ${formatUsd(opts.price_low)} – ${formatUsd(opts.price_high)}. Final number needs on-site measurements, core cuts if needed, and local labor/material.`;
  const p4 = `Next step: book a free on-site inspection and we lock scope before weather does. ${opts.booking_url}`;
  return {
    subject: `${opts.company} — roof ballpark ready (${action})`,
    text: [p1, p2, p3, p4].join("\n\n"),
    html: [p1, p2, p3, p4].map((p) => `<p>${p}</p>`).join(""),
  };
}

export function buildOwnerEmail(opts: {
  company: string;
  email: string;
  sqft: number;
  zip: string;
  action: string;
  roof_type: string;
  damage: string;
  life: number;
  price_low: number;
  price_high: number;
  summary: string;
  id: string;
}) {
  const subject = `New estimator lead — ${opts.company} (${opts.action})`;
  const text = [
    `New Commercial Roofing Estimator lead`,
    ``,
    `Company: ${opts.company}`,
    `Email: ${opts.email}`,
    `Sqft: ${opts.sqft}`,
    `Zip: ${opts.zip}`,
    ``,
    `AI summary: ${opts.summary}`,
    `Roof type: ${opts.roof_type}`,
    `Damage: ${opts.damage}`,
    `Life years: ${opts.life}`,
    `Action: ${opts.action}`,
    `Band: ${formatUsd(opts.price_low)} – ${formatUsd(opts.price_high)}`,
    ``,
    `Request ID: ${opts.id}`,
  ].join("\n");
  return { subject, text, html: `<pre style="font-family:inherit">${text}</pre>` };
}
