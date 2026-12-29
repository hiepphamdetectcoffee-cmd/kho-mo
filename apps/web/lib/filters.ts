import type { App } from "./github";
import { isCategory, type CategoryId } from "./categories";

/** Bộ lọc app dùng chung cho trang tìm kiếm / danh mục / nền tảng. Lọc qua URL query để chia sẻ được. */
export interface AppFilter {
  cat?: CategoryId;
  lic?: "mit" | "apache" | "gpl" | "other";
  stars?: 1000 | 10000 | 50000;
  install?: boolean;
  fresh?: 30 | 90 | 365;
  sort?: "stars" | "updated" | "name";
}

export type FilterParams = Record<string, string | undefined>;

export function parseFilter(sp: FilterParams): AppFilter {
  const f: AppFilter = {};
  if (sp.cat && isCategory(sp.cat)) f.cat = sp.cat;
  if (sp.lic === "mit" || sp.lic === "apache" || sp.lic === "gpl" || sp.lic === "other") f.lic = sp.lic;
  if (sp.stars === "1000" || sp.stars === "10000" || sp.stars === "50000") f.stars = Number(sp.stars) as AppFilter["stars"];
  if (sp.install === "1") f.install = true;
  if (sp.fresh === "30" || sp.fresh === "90" || sp.fresh === "365") f.fresh = Number(sp.fresh) as AppFilter["fresh"];
  if (sp.sort === "stars" || sp.sort === "updated" || sp.sort === "name") f.sort = sp.sort;
  return f;
}

export const hasFilter = (f: AppFilter) => !!(f.cat || f.lic || f.stars || f.install || f.fresh || f.sort);

function licenseGroup(license: string): AppFilter["lic"] {
  const l = (license || "").toUpperCase();
  if (l === "MIT") return "mit";
  if (l.startsWith("APACHE")) return "apache";
  if (l.includes("GPL")) return "gpl"; // GPL / AGPL / LGPL
  return "other";
}

export function matchesFilter(a: App, f: AppFilter): boolean {
  if (f.cat && !(a.categories ?? []).includes(f.cat)) return false;
  if (f.lic && licenseGroup(a.license) !== f.lic) return false;
  if (f.stars && a.stars < f.stars) return false;
  if (f.install && !Object.values(a.downloads ?? {}).some((d) => d?.file)) return false;
  if (f.fresh) {
    const t = Date.parse(a.pushedAt || "");
    if (!t || Date.now() - t > f.fresh * 86400_000) return false;
  }
  return true;
}

export function sortApps(apps: App[], sort?: AppFilter["sort"]): App[] {
  if (!sort) return apps;
  const out = [...apps];
  if (sort === "stars") out.sort((a, b) => b.stars - a.stars);
  else if (sort === "updated") out.sort((a, b) => (b.pushedAt || "").localeCompare(a.pushedAt || ""));
  else out.sort((a, b) => a.name.localeCompare(b.name, "vi"));
  return out;
}

export const applyFilter = (apps: App[], f: AppFilter) => sortApps(apps.filter((a) => matchesFilter(a, f)), f.sort);
