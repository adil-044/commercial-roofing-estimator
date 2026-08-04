import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import {
  DEFAULT_SETTINGS,
  type AppSettings,
  type EstimationRequest,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const REQUESTS_FILE = path.join(DATA_DIR, "requests.json");
const SETTINGS_FILE = path.join(DATA_DIR, "settings.json");

function ensure() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(REQUESTS_FILE)) fs.writeFileSync(REQUESTS_FILE, "[]");
  if (!fs.existsSync(SETTINGS_FILE)) {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2));
  }
}

export function getSettings(): AppSettings {
  ensure();
  const raw = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8")) as AppSettings;
  return { ...DEFAULT_SETTINGS, ...raw, pricing: { ...DEFAULT_SETTINGS.pricing, ...raw.pricing } };
}

export function saveSettings(partial: Partial<AppSettings>): AppSettings {
  const next = { ...getSettings(), ...partial };
  if (partial.pricing) {
    next.pricing = { ...getSettings().pricing, ...partial.pricing };
  }
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2));
  return next;
}

export function listRequests(): EstimationRequest[] {
  ensure();
  const rows = JSON.parse(fs.readFileSync(REQUESTS_FILE, "utf8")) as EstimationRequest[];
  return rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export function getRequest(id: string): EstimationRequest | null {
  return listRequests().find((r) => r.id === id) || null;
}

export function saveRequest(
  data: Omit<EstimationRequest, "id" | "created_at"> & { id?: string },
): EstimationRequest {
  ensure();
  const rows = listRequests();
  const row: EstimationRequest = {
    ...data,
    id: data.id || randomUUID(),
    created_at: new Date().toISOString(),
  };
  rows.unshift(row);
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(rows, null, 2));
  return row;
}

export function updateRequest(
  id: string,
  patch: Partial<EstimationRequest>,
): EstimationRequest | null {
  ensure();
  const rows = listRequests();
  const i = rows.findIndex((r) => r.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...patch };
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(rows, null, 2));
  return rows[i];
}
