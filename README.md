# Decisions (locked)

| Field | Value |
|---|---|
| Niche | **Commercial roofing** (also works for paving / fencing / signage / commercial painting with prompt swap) |
| Photos | 1–3: (1) wide roof field (2) seams/edges/penetrations (3) close-up damage or ponding |
| Pricing | Repair $3–8 · Recoat $4–12 · Replace $8–20 per sqft |
| Booking | https://calendly.com/uptisement/30min |
| Owner notify | khatriadil044@gmail.com (editable in Settings) |

Hero copy (Tribe proxy winner, conversion 0.79):  
**Stop guessing roof costs. Drop 1–3 photos — get a ballpark in minutes.**

# Commercial Roofing Estimator

Photo → AI vision → price band → prospect email + owner CC.

## Stack

Next.js 15 · TypeScript · Tailwind v4 · JSON file store · OpenAI/OpenRouter vision · Resend (optional)

## Setup

```bash
cd /root/commercial-roofing-estimator
cp .env.example .env.local
# set OPENAI_API_KEY or OPENROUTER_API_KEY
# optional: RESEND_API_KEY for live email
npm run dev
```

Open http://localhost:3000

Without an LLM key, analysis falls back to a deterministic demo parse (UI still testable).

## Pages

- `/` — lead form + big photo dropzone
- `/confirmation/[id]` — success
- `/admin` — all requests + filter by action
- `/settings` — owner email, booking URL, $/sqft bands

## Test checklist

- [ ] Submit with 1 photo
- [ ] Submit with 3 photos
- [ ] Submit without email → validation error
- [ ] AI fields saved on request record
- [ ] Prospect email sent or drafted (see logs / Resend)
- [ ] Owner notification includes contact + AI summary
