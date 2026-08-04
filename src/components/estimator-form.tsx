"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type Props = { bookingUrl: string };

export function EstimatorForm({ bookingUrl }: Props) {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [sqft, setSqft] = useState("");
  const [zip, setZip] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onFiles = useCallback((list: FileList | File[]) => {
    const next = Array.from(list).filter((f) => f.type.startsWith("image/")).slice(0, 3);
    setFiles(next);
    setPreviews(next.map((f) => URL.createObjectURL(f)));
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  const canSubmit = useMemo(
    () => company.trim() && email.trim() && Number(sqft) > 0 && zip.trim() && files.length >= 1,
    [company, email, sqft, zip, files],
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Valid email required");
      return;
    }
    if (!(Number(sqft) > 0)) {
      setError("Square footage must be a positive number");
      return;
    }
    if (files.length < 1) {
      setError("At least one photo required");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.set("company_name", company.trim());
      fd.set("email", email.trim());
      fd.set("square_footage", String(sqft));
      fd.set("zip_code", zip.trim());
      files.forEach((f) => fd.append("photos", f));
      const res = await fetch("/api/estimate", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Submit failed");
        setLoading(false);
        return;
      }
      router.push(`/confirmation/${data.id}`);
    } catch {
      setError("Network error — try again");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div
        className={`dropzone ${drag ? "active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
      >
        <input
          id="photos"
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(e) => e.target.files && onFiles(e.target.files)}
        />
        <label htmlFor="photos" className="block cursor-pointer">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white text-[var(--blue)] shadow-sm text-2xl font-bold">
            +
          </div>
          <p className="text-lg font-semibold text-[var(--blue-deep)]">Drop roof photos here</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            1–3 photos of the <strong>roof</strong> · wide field · seams/edges · damage close-up
          </p>
          <p className="mt-2 text-xs font-medium text-[var(--danger)]">
            Faces / selfies / unrelated photos are rejected — roof surface only.
          </p>
          <span className="mt-4 inline-flex rounded-md bg-[var(--blue)] px-4 py-2 text-sm font-semibold text-white">
            Choose photos
          </span>
        </label>
        {previews.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="h-24 w-full rounded-md object-cover" />
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="company">Company name</label>
          <input id="company" className="input" value={company} onChange={(e) => setCompany(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="email">Contact email</label>
          <input id="email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="sqft">Building square footage</label>
          <input id="sqft" type="number" min={1} className="input" value={sqft} onChange={(e) => setSqft(e.target.value)} required />
        </div>
        <div>
          <label className="label" htmlFor="zip">Zip / postal code</label>
          <input id="zip" className="input" value={zip} onChange={(e) => setZip(e.target.value)} required />
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-[var(--danger)]" role="alert">
          {error}
        </div>
      )}

      <button type="submit" className="btn w-full sm:w-auto" disabled={loading || !canSubmit}>
        {loading ? "Analyzing photos…" : "Get my ballpark estimate"}
      </button>
      <p className="text-xs text-[var(--muted)]">
        Ballpark only — free on-site inspection locks scope. Book:{" "}
        <a className="text-[var(--blue)] underline" href={bookingUrl} target="_blank" rel="noreferrer">
          inspection calendar
        </a>
      </p>
    </form>
  );
}
