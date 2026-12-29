import Link from "@/components/Link";
import { CATEGORIES, CATEGORY_ORDER } from "@/lib/categories";
import { hasFilter, type AppFilter } from "@/lib/filters";

/**
 * Hàng chip lọc sâu (danh mục / giấy phép / sao / bản cài / cập nhật / sắp xếp).
 * Mọi lựa chọn nằm trên URL query; `base` là query hiện tại cần giữ (q, type, platform, p…).
 */
export function AppFilters({
  path,
  base,
  filter,
  showCategory = true,
  count,
}: {
  path: string;
  base: Record<string, string | undefined>;
  filter: AppFilter;
  showCategory?: boolean;
  count?: number;
}) {
  const href = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      ...base,
      cat: filter.cat,
      lic: filter.lic,
      stars: filter.stars ? String(filter.stars) : undefined,
      install: filter.install ? "1" : undefined,
      fresh: filter.fresh ? String(filter.fresh) : undefined,
      sort: filter.sort,
      ...patch,
    };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `${path}?${s}` : path;
  };
  const chip = (label: string, on: boolean, patch: Record<string, string | undefined>) => (
    <Link prefetch={false} key={label} href={href(patch)} className={"chip sm" + (on ? " on" : "")} aria-pressed={on}>
      {label}
    </Link>
  );
  const row = (label: string, chips: React.ReactNode) => (
    <div className="chips" aria-label={label}>
      <span className="filter-label">{label}</span>
      {chips}
    </div>
  );

  return (
    <div className="filters app-filters">
      {showCategory &&
        row("Danh mục", [
          chip("Tất cả", !filter.cat, { cat: undefined }),
          ...CATEGORY_ORDER.map((id) => chip(CATEGORIES[id].label, filter.cat === id, { cat: filter.cat === id ? undefined : id })),
        ])}
      {row("Giấy phép", [
        chip("Tất cả", !filter.lic, { lic: undefined }),
        chip("MIT", filter.lic === "mit", { lic: filter.lic === "mit" ? undefined : "mit" }),
        chip("Apache", filter.lic === "apache", { lic: filter.lic === "apache" ? undefined : "apache" }),
        chip("GPL", filter.lic === "gpl", { lic: filter.lic === "gpl" ? undefined : "gpl" }),
        chip("Khác", filter.lic === "other", { lic: filter.lic === "other" ? undefined : "other" }),
      ])}
      {row("Số sao", [
        chip("Tất cả", !filter.stars, { stars: undefined }),
        chip("Trên 1k", filter.stars === 1000, { stars: filter.stars === 1000 ? undefined : "1000" }),
        chip("Trên 10k", filter.stars === 10000, { stars: filter.stars === 10000 ? undefined : "10000" }),
        chip("Trên 50k", filter.stars === 50000, { stars: filter.stars === 50000 ? undefined : "50000" }),
      ])}
      {row("Khác", [
        chip("Có bản cài sẵn", !!filter.install, { install: filter.install ? undefined : "1" }),
        chip("Cập nhật 30 ngày", filter.fresh === 30, { fresh: filter.fresh === 30 ? undefined : "30" }),
        chip("Cập nhật 3 tháng", filter.fresh === 90, { fresh: filter.fresh === 90 ? undefined : "90" }),
        chip("Cập nhật 1 năm", filter.fresh === 365, { fresh: filter.fresh === 365 ? undefined : "365" }),
      ])}
      {row("Sắp xếp", [
        chip("Mặc định", !filter.sort, { sort: undefined }),
        chip("Nhiều sao nhất", filter.sort === "stars", { sort: filter.sort === "stars" ? undefined : "stars" }),
        chip("Mới cập nhật", filter.sort === "updated", { sort: filter.sort === "updated" ? undefined : "updated" }),
        chip("Tên A–Z", filter.sort === "name", { sort: filter.sort === "name" ? undefined : "name" }),
      ])}
      {hasFilter(filter) && (
        <div className="chips">
          <span className="filter-count">{count !== undefined ? `${count} kết quả sau lọc` : "Đang lọc"}</span>
          <Link prefetch={false} href={href({ cat: undefined, lic: undefined, stars: undefined, install: undefined, fresh: undefined, sort: undefined })} className="chip sm filter-clear">
            ✕ Xoá bộ lọc
          </Link>
        </div>
      )}
    </div>
  );
}
