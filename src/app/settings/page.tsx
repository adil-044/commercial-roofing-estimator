"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { AppSettings } from "@/lib/types";

export default function SettingsPage() {
  const [pin, setPin] = useState("");
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  async function load(p = pin) {
    const res = await fetch("/api/settings", { headers: { "x-admin-pin": p } });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unauthorized");
      return;
    }
    setError("");
    setSettings(data.settings);
    sessionStorage.setItem("cre_admin_pin", p);
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("cre_admin_pin");
    if (saved) {
      setPin(saved);
      load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save() {
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json", "x-admin-pin": pin },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setSettings(data.settings);
    setMsg("Saved");
  }

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-10">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Settings</h1>
        <Link href="/admin" className="btn btn-ghost text-sm">Admin</Link>
      </header>

      {!settings ? (
        <div className="card space-y-3 p-5">
          <label className="label">Admin PIN</label>
          <input className="input" type="password" value={pin} onChange={(e) => setPin(e.target.value)} />
          <button className="btn" onClick={() => load()}>Unlock</button>
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        </div>
      ) : (
        <div className="card space-y-4 p-5">
          <div>
            <label className="label">Owner notification email (CC)</label>
            <input
              className="input"
              value={settings.owner_email}
              onChange={(e) => setSettings({ ...settings, owner_email: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Book free on-site inspection link</label>
            <input
              className="input"
              value={settings.booking_url}
              onChange={(e) => setSettings({ ...settings, booking_url: e.target.value })}
            />
          </div>
          <fieldset className="space-y-3 rounded-lg border border-[var(--line)] p-3">
            <legend className="px-1 text-sm font-semibold">$/sqft bands</legend>
            {(["repair", "recoat", "replace"] as const).map((k) => (
              <div key={k} className="grid grid-cols-[5rem_1fr_1fr] items-center gap-2">
                <span className="capitalize text-sm">{k}</span>
                <input
                  className="input"
                  type="number"
                  value={settings.pricing[k].low}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pricing: {
                        ...settings.pricing,
                        [k]: { ...settings.pricing[k], low: Number(e.target.value) },
                      },
                    })
                  }
                />
                <input
                  className="input"
                  type="number"
                  value={settings.pricing[k].high}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pricing: {
                        ...settings.pricing,
                        [k]: { ...settings.pricing[k], high: Number(e.target.value) },
                      },
                    })
                  }
                />
              </div>
            ))}
          </fieldset>
          <button className="btn" onClick={save}>Save settings</button>
          {msg && <p className="text-sm text-[var(--ok)]">{msg}</p>}
          {error && <p className="text-sm text-[var(--danger)]">{error}</p>}
        </div>
      )}
    </main>
  );
}
