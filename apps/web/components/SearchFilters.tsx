import Link from "@/components/Link";
import { PLATFORMS, PLATFORM_ORDER } from "@/lib/platforms";
import type { AppFilter } from "@/lib/filters";

export type SearchType = "all" | "apps" | "repos" | "devs" | "cli" | "skills";

const TYPES: { id: SearchType; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "apps", label: "Ứng dụng" },
  { id: "repos", label: "Kho mã" },
  { id: "devs", label: "Nhà phát triển" },
  { id: "cli", label: "Dòng lệnh" },
  { id: "skills", label: "Kỹ năng AI" },
];

function href(q: string, type: SearchType, platform?: string, filter?: AppFilter) {
  const p = new URLSearchParams({ q });
  if (type !== "all") p.set("type", type);
  if (platform && (type === "all" || type === "apps")) p.set("platform", platform);
  if (filter && (type === "all" || type === "apps" || type === "repos")) {
    if (filter.cat) p.set("cat", filter.cat);
    if (filter.lic) p.set("lic", filter.lic);
    if (filter.stars) p.set("stars", String(filter.stars));
    if (filter.install) p.set("install", "1");
    if (filter.fresh) p.set("fresh", String(filter.fresh));
    if (filter.sort) p.set("sort", filter.sort);
  }
  return `/search?${p.toString()}`;
}

export function SearchFilters({ q, type, platform, filter }: { q: string; type: SearchType; platform?: string; filter?: AppFilter }) {
  const showPlatforms = type === "all" || type === "apps";
  return (
    <div className="filters">
      <div className="chips" role="tablist" aria-label="Loại kết quả">
        {TYPES.map((t) => (
          <Link prefetch={false} key={t.id} href={href(q, t.id, platform, filter)} role="tab" aria-selected={type === t.id} className={"chip" + (type === t.id ? " on" : "")}>
            {t.label}
          </Link>
        ))}
      </div>
      {showPlatforms && (
        <div className="chips" aria-label="Nền tảng">
          <Link prefetch={false} href={href(q, type, undefined, filter)} className={"chip sm" + (!platform ? " on" : "")}>Mọi nền tảng</Link>
          {PLATFORM_ORDER.map((id) => (
            <Link prefetch={false} key={id} href={href(q, type, id, filter)} className={"chip sm" + (platform === id ? " on" : "")}>{PLATFORMS[id].label}</Link>
          ))}
        </div>
      )}
    </div>
  );
}
