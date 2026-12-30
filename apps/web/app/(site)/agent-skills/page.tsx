import type { Metadata } from "next";
import Link from "@/components/Link";
import { SkillGrid } from "@/components/SkillCard";
import { JsonLd } from "@/components/JsonLd";
import { ensureRuntime } from "@/lib/admin/runtime";
import { SKILL_CATEGORIES, listSkills, skillCategory, skillCategoryCounts, skillTotal, type SkillSort } from "@/lib/skills";
import { breadcrumbSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skill AI — thư viện skill cho Claude Code, Codex",
  description: "Hàng nghìn skill riêng lẻ cho trợ lý lập trình AI, chia 14 chuyên mục như phương pháp kỹ thuật, thiết kế, video, bảo mật. Sao chép lệnh cài npx skills add.",
  alternates: { canonical: "/agent-skills" },
};

type Sp = { q?: string; p?: string; cat?: string; sort?: string };
const PAGE = 60;
const SORTS: { id: SkillSort; label: string }[] = [
  { id: "stars", label: "Nhiều sao nhất" },
  { id: "new", label: "Mới cập nhật" },
  { id: "name", label: "Tên A–Z" },
];

export default async function AgentSkills({ searchParams }: { searchParams: Promise<Sp> }) {
  await ensureRuntime();
  const sp = await searchParams;
  const cat = skillCategory(sp.cat ?? "")?.id;
  const sort: SkillSort = SORTS.some((s) => s.id === sp.sort) ? (sp.sort as SkillSort) : "stars";
  const counts = skillCategoryCounts();
  const total = skillTotal();
  const filtered = listSkills({ cat, q: sp.q, sort });
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const skills = filtered.slice((page - 1) * PAGE, page * PAGE);
  const active = cat ? skillCategory(cat) : undefined;
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      cat, q: sp.q, sort: sort !== "stars" ? sort : undefined, ...patch,
    };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/agent-skills?${s}` : "/agent-skills";
  };
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Skill AI", path: "/agent-skills" }])]} />
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h">
          <h1>Skill AI</h1>
          <span style={{ fontSize: 14 }}>{total.toLocaleString("vi-VN")} skill · 14 chuyên mục</span>
        </div>
        <p className="cat-sub">
          Skill là thư mục chứa file SKILL.md dạy trợ lý lập trình AI như Claude Code, Codex làm một việc cụ thể.
          Mỗi thẻ là một skill riêng lẻ; bấm sao chép để lấy lệnh cài. Skill có thể chạy code trên máy bạn, hãy đọc trước khi cài.
        </p>
        <nav className="skill-cats" aria-label="Chuyên mục skill">
          <Link prefetch={false} className={`chip sm${!cat ? " on" : ""}`} href={qs({ cat: undefined, p: undefined })}>
            Tất cả <b>{total.toLocaleString("vi-VN")}</b>
          </Link>
          {SKILL_CATEGORIES.map((c) => (
            <Link key={c.id} prefetch={false} className={`chip sm${cat === c.id ? " on" : ""}`} href={qs({ cat: c.id, p: undefined })} title={c.about}>
              {c.label} <b>{(counts.get(c.id) ?? 0).toLocaleString("vi-VN")}</b>
            </Link>
          ))}
        </nav>
        {active && <p className="cat-sub" style={{ marginTop: 10 }}>{active.label}: {active.about}.</p>}
        <form className="search skill-search" action="/agent-skills" role="search">
          {cat && <input type="hidden" name="cat" value={cat} />}
          {sort !== "stars" && <input type="hidden" name="sort" value={sort} />}
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Tìm skill, ví dụ: grill-me, remotion…" aria-label="Tìm trong mục Skill AI" autoComplete="off" enterKeyHint="search" spellCheck={false} />
          <button type="submit" className="chip sm on">Tìm</button>
          {sp.q && <Link prefetch={false} href={qs({ q: undefined, p: undefined })} className="chip sm">✕ Xoá tìm kiếm</Link>}
        </form>
        <nav className="skill-cats" aria-label="Sắp xếp skill" style={{ marginTop: 10 }}>
          <span className="filter-label">Sắp xếp</span>
          {SORTS.map((s) => (
            <Link key={s.id} prefetch={false} className={`chip sm${sort === s.id ? " on" : ""}`} href={qs({ sort: s.id !== "stars" ? s.id : undefined, p: undefined })}>
              {s.label}
            </Link>
          ))}
        </nav>
        <p className="res-note" style={{ marginTop: 12 }}>
          {filtered.length.toLocaleString("vi-VN")} skill{active ? ` trong ${active.label}` : ""}{sp.q ? ` cho “${sp.q}”` : ""} · trang {page}/{pages}
        </p>
        <SkillGrid skills={skills} empty={sp.q ? `Không tìm thấy skill nào cho “${sp.q}”.` : "Chưa có skill nào trong mục này."} />
        {pages > 1 && (
          <nav className="chips skill-pager" aria-label="Phân trang Skill AI">
            {page > 1 && <Link prefetch={false} className="chip sm" href={qs({ p: page - 1 > 1 ? String(page - 1) : undefined })}>← Trang trước</Link>}
            <span className="filter-count">Trang {page}/{pages}</span>
            {page < pages && <Link prefetch={false} className="chip sm" href={qs({ p: String(page + 1) })}>Trang sau →</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
