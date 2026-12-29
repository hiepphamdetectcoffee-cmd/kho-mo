import { AdSense } from "@/components/AdSense";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, itemListSchema } from "@/lib/seo";
import { Grid } from "@/components/AppTile";
import { MoreGrid } from "@/components/MoreGrid";
import { catalogCategory } from "@/lib/catalog";
import { AppFilters } from "@/components/AppFilters";
import { applyFilter, hasFilter, parseFilter } from "@/lib/filters";
import { CATEGORIES, CATEGORY_ORDER, isCategory } from "@/lib/categories";
import { PLATFORMS, PLATFORM_ORDER, isPlatform } from "@/lib/platforms";

export const revalidate = 3600; // admin changes show up at once: the admin actions revalidate
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORY_ORDER.map((slug) => ({ slug }));

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ p?: string; lic?: string; stars?: string; install?: string; fresh?: string; sort?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isCategory(slug)) return {};
  const c = CATEGORIES[slug];
  return {
    title: `${c.label}: open-source apps`,
    description: c.blurb,
    alternates: { canonical: `/category/${slug}` },
    openGraph: { type: "website", url: `/category/${slug}`, title: `Open-source ${c.label.toLowerCase()} apps`, description: c.blurb, images: ["/og-repoxin-3046.png"] },
  };
}

function filterQuery(f: ReturnType<typeof parseFilter>, sep = "?") {
  const p = new URLSearchParams();
  if (f.lic) p.set("lic", f.lic);
  if (f.stars) p.set("stars", String(f.stars));
  if (f.install) p.set("install", "1");
  if (f.fresh) p.set("fresh", String(f.fresh));
  if (f.sort) p.set("sort", f.sort);
  const s = p.toString();
  return s ? sep + s : "";
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!isCategory(slug)) notFound();
  const sp = await searchParams;
  const { p } = sp;
  const filter = parseFilter(sp);
  const platform = p && isPlatform(p) ? p : undefined;
  await ensureRuntime();
  const c = CATEGORIES[slug];
  // listed apps render at once; the grid then adds matching apps fetched live from GitHub
  const all = catalogCategory(slug, 2000, platform);
  const apps = applyFilter(all, filter);
  return (
    <>
      <JsonLd data={[itemListSchema(`Open-source ${c.label} apps`, apps, `/category/${slug}`), breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Categories", path: "/categories" }, { name: c.label, path: `/category/${slug}` }])]} />
      <AdSense />
      <nav className="crumbs"><a href="/">Home</a><span>/</span><a href="/categories">Categories</a><span>/</span><span className="cur">{c.label}</span></nav>
      <section className="sec" style={{ marginTop: 24 }}>
        <div className="sec-h"><h1>{c.label} apps</h1><span style={{ fontSize: 14 }}>{apps.length} app{hasFilter(filter) ? ` sau lọc (tổng ${all.length})` : ""}</span></div>
        <p className="cat-sub">{c.blurb}</p>
        <div className="chips cat-plats" aria-label="Nền tảng">
          <Link href={`/category/${slug}${filterQuery(filter)}`} className={"chip sm" + (!platform ? " on" : "")}>Mọi nền tảng</Link>
          {PLATFORM_ORDER.map((id) => (
            <Link key={id} href={`/category/${slug}?p=${id}${filterQuery(filter, "&")}`} className={"chip sm" + (platform === id ? " on" : "")}>{PLATFORMS[id].label}</Link>
          ))}
        </div>
        <AppFilters path={`/category/${slug}`} base={{ p: platform }} filter={filter} showCategory={false} count={apps.length} />
        {c.discover || apps.length
          ? <MoreGrid key={platform ?? "all"} apps={apps} platform={platform} empty={`Chưa có app ${c.label.toLowerCase()}${platform ? ` cho ${PLATFORMS[platform].label}` : ""} khớp bộ lọc.`} />
          : <Grid apps={apps} empty={`Chưa có app ${c.label.toLowerCase()} khớp bộ lọc.`} />}
      </section>
    </>
  );
}
