export async function sendEmail(opts: {
  to: string;
  cc?: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ ok: boolean; draft?: boolean; id?: string; error?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Commercial Roofing Estimator <onboarding@resend.dev>";

  if (!key) {
    console.log("[email-draft]", JSON.stringify({ ...opts, from }, null, 2));
    return { ok: true, draft: true };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [opts.to],
      cc: opts.cc ? [opts.cc] : undefined,
      subject: opts.subject,
      text: opts.text,
      html: opts.html || opts.text,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    console.error("Resend error", error);
    return { ok: false, error };
  }
  const data = await res.json();
  return { ok: true, id: data.id };
}
