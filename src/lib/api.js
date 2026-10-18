export const CATEGORIES = [
  "flood",
  "pothole",
  "waste",
  "streetlight",
  "water_supply",
  "infrastructure",
  "other",
];
export const STATUSES = ["open", "in_progress", "resolved"];
export const label = (s) => s.replace("_", " ");

export const age = (iso) => {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
};

const qs = (o) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o))
    if (v !== "" && v != null && v !== false) p.set(k, String(v));
  return p.toString();
};

async function call(path, init = {}) {
  const res = await fetch(`/api${path}`, {
    cache: "no-store",
    ...init,
    headers: { "content-type": "application/json" },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || body?.error || `Request failed (${res.status})`);
  return body;
}

export const getHeatmap = ({ category, sinceHours, includeResolved }) =>
  call(`/heatmap?${qs({ category, sinceHours, includeResolved })}`);
export const getReports = ({ category } = {}) => call(`/reports?${qs({ category, limit: 100 })}`);
export const createReport = (body) =>
  call("/reports", { method: "POST", body: JSON.stringify(body) });
export const deleteReport = (id) => call(`/reports/${id}`, { method: "DELETE" });
export const setStatus = (id, status) =>
  call(`/reports/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
