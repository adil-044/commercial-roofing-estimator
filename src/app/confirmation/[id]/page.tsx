import Link from "next/link";
import { getRequest } from "@/lib/store";
import { formatUsd } from "@/lib/pricing-email";
import { getSettings } from "@/lib/store";
import { notFound } from "next/navigation";

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = getRequest(id);
  if (!row) notFound();
  const settings = getSettings();

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-16">
      <div className="card p-8 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-[var(--ok)]">Estimate queued</p>
        <h1 className="mt-2 text-2xl font-bold">Check your inbox</h1>
        <p className="mt-3 text-[var(--muted)]">
          We emailed <strong>{row.email}</strong> a 4-part ballpark for{" "}
          <strong>{row.company_name}</strong>.
        </p>
        <div className="mt-6 rounded-lg bg-[var(--blue-soft)] px-4 py-3 text-left text-sm">
          <div>Action: <strong className="capitalize">{row.recommended_action}</strong></div>
          <div>Band: <strong>{formatUsd(row.price_band_low)} – {formatUsd(row.price_band_high)}</strong></div>
          <div>Roof: {row.roof_type}</div>
        </div>
        <a
          href={settings.booking_url}
          target="_blank"
          rel="noreferrer"
          className="btn mt-6 w-full"
        >
          Book free on-site inspection
        </a>
        <Link href="/" className="mt-4 inline-block text-sm text-[var(--blue)] underline">
          Submit another roof
        </Link>
      </div>
    </main>
  );
}
