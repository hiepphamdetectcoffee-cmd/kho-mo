import type { Metadata } from "next";
import Link from "@/components/Link";
import { Grid } from "@/components/AppTile";
import { AppFilters } from "@/components/AppFilters";
import { JsonLd } from "@/components/JsonLd";
import { ensureRuntime } from "@/lib/admin/runtime";
import { COLLECTIONS, loadCollection } from "@/lib/collections";
import { applyFilter, parseFilter } from "@/lib/filters";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";

const c = COLLECTIONS["agent-skills"];
export const metadata: Metadata = { title: c.title, description: c.description, alternates: { canonical: c.path } };

type Sp = { q?: string; p?: string; lic?: string; stars?: string; install?: string; fresh?: string; sort?: string };
const PAGE = 96;

export default async function AgentSkills({ searchParams }: { searchParams: Promise<Sp> }) {
  await ensureRuntime();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const filter = parseFilter(sp);
  const all = await loadCollection("agent-skills");
  const searched = q
    ? all.filter((a) => `${a.fullName} ${a.description} ${a.topics.join(" ")}`.toLowerCase().includes(q))
    : all;
  const filtered = applyFilter(searched, filter);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.p) || 1));
  const apps = filtered.slice((page - 1) * PAGE, page * PAGE);
  const qs = (patch: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      q: sp.q, lic: sp.lic, stars: sp.stars, install: sp.install, fresh: sp.fresh, sort: sp.sort, ...patch,
    };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `/agent-skills?${s}` : "/agent-skills";
  };
  return (
    <>
      <JsonLd data={[itemListSchema(c.title, apps, c.path), breadcrumbSchema([{ name: "Home", path: "/" }, { name: c.title, path: c.path }])]} />
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h">
          <h1>Skill AI</h1>
          <span style={{ fontSize: 14 }}>{all.length.toLocaleString("vi-VN")} repo skill</span>
        </div>
        <p className="cat-sub">
          Skill là thư mục chứa file SKILL.md dạy trợ lý lập trình AI như Claude Code, Codex làm một việc cụ thể.
          Bấm nút sao chép trên thẻ để lấy lệnh cài <code>npx skills add {"{repo}"}</code>. Skill có thể chạy code trên máy bạn, hãy đọc trước khi cài.
        </p>
        <form className="search skill-search" action="/agent-skills" role="search">
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Tìm skill, ví dụ: superpowers…" aria-label="Tìm trong mục Skill AI" autoComplete="off" enterKeyHint="search" spellCheck={false} />
          <button type="submit" className="chip sm on">Tìm</button>
          {sp.q && <Link prefetch={false} href="/agent-skills" className="chip sm">✕ Xoá tìm kiếm</Link>}
        </form>
        <AppFilters path="/agent-skills" base={{ q: sp.q }} filter={filter} showCategory={false} count={filtered.length} />
        <p className="res-note" style={{ marginTop: 12 }}>
          {filtered.length.toLocaleString("vi-VN")} kết quả{sp.q ? ` cho “${sp.q}”` : ""} · trang {page}/{pages}
        </p>
        <Grid apps={apps} bare empty={sp.q ? `Không tìm thấy skill nào cho “${sp.q}”.` : "Chưa có skill nào trong mục này."} />
        {pages > 1 && (
          <nav className="chips" aria-label="Phân trang Skill AI" style={{ marginTop: 16 }}>
            {page > 1 && <Link prefetch={false} className="chip sm" href={qs({ p: page - 1 > 1 ? String(page - 1) : undefined })}>← Trang trước</Link>}
            <span className="filter-count">Trang {page}/{pages}</span>
            {page < pages && <Link prefetch={false} className="chip sm" href={qs({ p: String(page + 1) })}>Trang sau →</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
