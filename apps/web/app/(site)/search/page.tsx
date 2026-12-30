import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { Grid } from "@/components/AppTile";
import { DevGrid, type DevLite } from "@/components/DevTile";
import { SearchFilters, type SearchType } from "@/components/SearchFilters";
import { AppFilters } from "@/components/AppFilters";
import { applyFilter, hasFilter, parseFilter } from "@/lib/filters";
import type { App } from "@/lib/github";
import { liveDevs, liveRepos } from "@/lib/liveSearch";
import { catalogReady, catalogSearch } from "@/lib/catalog";
import { searchCollection, type CollectionId } from "@/lib/collections";
import { isPlatform, type PlatformId } from "@/lib/platforms";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Sp> }): Promise<Metadata> {
  const { q } = await searchParams;
  return { title: q ? `Tìm kiếm: ${q}` : "Tìm kiếm", robots: { index: false, follow: true } };
}

type Sp = { q?: string; type?: string; platform?: string; cat?: string; lic?: string; stars?: string; install?: string; fresh?: string; sort?: string };

const IN_COLLECTION: Partial<Record<SearchType, CollectionId>> = { cli: "command-line", skills: "agent-skills" };

export default async function Search({ searchParams }: { searchParams: Promise<Sp> }) {
  await ensureRuntime();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const type: SearchType = (["apps", "repos", "devs", "cli", "skills"] as const).includes(sp.type as "apps") ? (sp.type as SearchType) : "all";
  const platform: PlatformId | undefined = sp.platform && isPlatform(sp.platform) ? sp.platform : undefined;
  const filter = parseFilter(sp);

  if (!q) {
    return (
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h"><h2>Tìm kiếm</h2></div>
        <div className="empty">Nhập từ khoá để tìm ứng dụng, kho mã và nhà phát triển.</div>
      </section>
    );
  }

  const wantApps = type === "all" || type === "apps";
  const catHits = wantApps ? (catalogReady ? catalogSearch(q, type === "apps" ? 60 : 12, platform, filter) : []) : [];
  const catIds = new Set(catHits.map((a) => a.fullName));

  const collection = IN_COLLECTION[type];
  const inCollection = collection ? await searchCollection(collection, q) : [];

  const [liveAll, devs] = await Promise.all([
    wantApps || type === "repos" ? liveRepos(q, type === "all" ? 12 : 24, catIds) : Promise.resolve([] as App[]),
    type === "devs" || type === "all" ? liveDevs(q, type === "devs" ? 24 : 6) : Promise.resolve([] as DevLite[]),
  ]);

  // No barriers: any repo with installable release files counts as an app, even without a license / many stars.
  const liveApps = applyFilter(liveAll.filter((a) => a.downloads && (!platform || a.downloads[platform])), filter);
  const appHits = wantApps ? [...catHits, ...liveApps].slice(0, type === "apps" ? 60 : 12) : [];
  const repos = type === "repos" || type === "all" ? applyFilter(liveAll.filter((a) => !platform || a.downloads?.[platform]), filter) : [];

  const total = appHits.length + repos.length + devs.length + inCollection.length;
  const noneText = (what: string) => <>Không tìm thấy {what} cho “<span translate="no">{q}</span>”. Kiểm tra lại chính tả hoặc thử bộ lọc khác.</>;

  return (
    <section className="sec" style={{ marginTop: 24 }}>
      <div className="sec-h">
        <h2>Kết quả cho “<span translate="no">{q}</span>”</h2>
        <span style={{ fontSize: 14 }}>{total} kết quả{hasFilter(filter) ? " sau lọc" : ""}</span>
      </div>
      <SearchFilters q={q} type={type} platform={platform} filter={filter} />
      {(type === "all" || type === "apps" || type === "repos") && (
        <AppFilters path="/search" base={{ q, type: type === "all" ? undefined : type, platform }} filter={filter} count={appHits.length + repos.length} />
      )}

      {collection && (
        <div className="res-sec">
          <Grid apps={inCollection} bare empty={noneText(type === "cli" ? "công cụ dòng lệnh" : "kỹ năng AI")} />
        </div>
      )}

      {(type === "all" || type === "apps") && (
        <div className="res-sec">
          {type === "all" && <h3 className="res-h">Ứng dụng</h3>}
          <Grid apps={appHits} platform={platform} empty={noneText(platform ? `ứng dụng ${platform}` : "ứng dụng")} />
          {type === "all" && appHits.length >= 12 && (
            <p style={{ marginTop: 12 }}><Link className="link" href={`/search?q=${encodeURIComponent(q)}&type=apps`}>Xem tất cả ứng dụng →</Link></p>
          )}
        </div>
      )}

      {(type === "all" || type === "devs") && (devs.length > 0 || type === "devs") && (
        <div className="res-sec">
          {type === "all" && <h3 className="res-h">Nhà phát triển</h3>}
          <DevGrid devs={devs} empty={`Không tìm thấy nhà phát triển cho “${q}”.`} />
        </div>
      )}

      {(type === "all" || type === "repos") && (repos.length > 0 || type === "repos") && (
        <div className="res-sec">
          {type === "all" && <h3 className="res-h">Kho mã</h3>}
          <p className="res-note">Mọi kho mã công khai, kể cả kho chưa có giấy phép mã nguồn mở.</p>
          <Grid apps={repos} empty={noneText("kho mã")} />
        </div>
      )}
    </section>
  );
}
