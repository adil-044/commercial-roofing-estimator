"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EstimationRequest } from "@/lib/types";

function money(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

export default function AdminPage() {
  const [pin, setPin] = useState("");
  const [authed, setAuthed] = useState(false);
  const [action, setAction] = useState("all");
  const [rows, setRows] = useState<EstimationRequest[]>([]);
  const [error, setError] = useState("");

  async function load(nextAction = action, nextPin = pin) {
    setError("");
    const q = new URLSearchParams();
    if (nextAction !== "all") q.set("action", nextAction);
    const res = await fetch(`/api/requests?${q}`, { headers: { "x-admin-pin": nextPin } });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unauthorized");
      setAuthed(false);
      return;
    }
    setAuthed(true);
    setRows(data.requests || []);
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("cre_admin_pin");
    if (saved) {
      setPin(saved);
      load("all", saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-10">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admin — Estimation requests</h1>
          <p className="text-sm text-[var(--muted)]">AI analysis · pricing · email status</p>
        </div>
        <div className="flex gap-2">
          <Link href="/settings" className="btn btn-ghost text-sm">Settings</Link>
          <Link href="/" className="btn btn-ghost text-sm">Estimator</Link>
        </div>
      </header>

      {!authed ? (
        <div className="card max-w-md p-5 space-y-3">
          <label className="label" htmlFor="pin">Admin PIN</label>
          <input id="pin" className="input" type="password" value={pin} onChange={(e) => setPin(e.target.value)} />
          <button
            className="btn"
            onClick={() => {
              sessionStorage.setItem("cre_admin_pin", pin);
              load("all", pin);
            }}
          >
            Unlock
          </button>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {["all", "repair", "recoat", "replace"].map((a) => (
              <button
                key={a}
                className={`btn text-sm ${action === a ? "" : "btn-ghost"}`}
                onClick={() => {
                  setAction(a);
                  load(a, pin);
                }}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="card overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-[var(--line)] bg-[var(--blue-soft)]">
                <tr>
                  <th className="px-3 py-2">Company</th>
                  <th className="px-3 py-2">Action</th>
                  <th className="px-3 py-2">Band</th>
                  <th className="px-3 py-2">AI</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">When</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--line)] align-top">
                    <td className="px-3 py-3">
                      <div className="font-semibold">{r.company_name}</div>
                      <div className="text-[var(--muted)]">{r.email}</div>
                      <div className="text-xs text-[var(--muted)]">{r.square_footage.toLocaleString()} sqft · {r.zip_code}</div>
                    </td>
                    <td className="px-3 py-3 capitalize">{r.recommended_action}</td>
                    <td className="px-3 py-3">{money(r.price_band_low)}–{money(r.price_band_high)}</td>
                    <td className="px-3 py-3 max-w-xs">
                      <div>{r.roof_type}</div>
                      <div className="text-[var(--muted)]">{r.visible_damage}</div>
                      <div className="text-xs">Life ~{r.estimated_life_years}y</div>
                    </td>
                    <td className="px-3 py-3">
                      {r.email_sent ? "sent" : "draft/fail"}
                      <div className="text-xs text-[var(--muted)]">
                        owner {r.contractor_notified ? "yes" : "no"}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-[var(--muted)]">
                      {new Date(r.created_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-8 text-center text-[var(--muted)]">No requests yet</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
}
