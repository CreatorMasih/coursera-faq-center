import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function getEmbedVideoUrl(url?: string | null): string | null {
  if (!url || !isSafeHttpUrl(url)) return null;
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.replace(/^www\./, "");

    if (host === "youtube.com" || host === "m.youtube.com") {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${encodeURIComponent(v)}`;
      if (parsed.pathname.startsWith("/embed/")) return url.trim();
    }
    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "").trim();
      if (id) return `https://www.youtube.com/embed/${encodeURIComponent(id)}`;
    }
    if (host === "loom.com" && parsed.pathname.includes("/share/")) {
      return url.trim().replace("/share/", "/embed/");
    }
    return null;
  } catch {
    return null;
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function isDateActive(startDate?: string, endDate?: string): boolean {
  const now = new Date();
  if (startDate) {
    const start = new Date(startDate);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (endDate) {
    const end = new Date(endDate);
    // Include the entire end date day
    end.setHours(23, 59, 59, 999);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

export function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
  const b = Math.max(0, (num & 0x0000ff) - amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function lightenHex(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#eff6ff";
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) * 0.1) + 255 * 0.9));
  const g = Math.min(255, Math.round((((num >> 8) & 0x00ff) * 0.1) + 255 * 0.9));
  const b = Math.min(255, Math.round(((num & 0x0000ff) * 0.1) + 255 * 0.9));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
