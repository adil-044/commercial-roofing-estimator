import Link from "next/link";
import { EstimatorForm } from "@/components/estimator-form";
import { getSettings } from "@/lib/store";

export default function HomePage() {
  const settings = getSettings();
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10 sm:py-14">
      <header className="mb-8 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--blue)]">
            Commercial Roofing Estimator
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            Stop guessing roof costs. Drop 1–3 photos — get a ballpark in minutes.
          </h1>
          <p className="mt-3 max-w-2xl text-[var(--muted)]">
            Upload clear roof photos. We identify membrane type, visible damage, and a planning price band —
            then email you next steps.
          </p>
        </div>
        <Link href="/admin" className="btn-ghost btn shrink-0 text-sm">
          Admin
        </Link>
      </header>

      <section className="card p-5 sm:p-7">
        <EstimatorForm bookingUrl={settings.booking_url} />
      </section>

      <section className="mt-8 grid gap-3 text-sm text-[var(--muted)] sm:grid-cols-3">
        <div className="card p-4">
          <strong className="text-[var(--ink)]">Photos that help</strong>
          <p className="mt-1">Wide field · seams/edges · ponding or damage close-up</p>
        </div>
        <div className="card p-4">
          <strong className="text-[var(--ink)]">Price bands</strong>
          <p className="mt-1">Repair $3–8 · Recoat $4–12 · Replace $8–20 / sqft</p>
        </div>
        <div className="card p-4">
          <strong className="text-[var(--ink)]">Also fits</strong>
          <p className="mt-1">Paving · fencing · signage · commercial painting (swap prompt)</p>
        </div>
      </section>
    </main>
  );
}
