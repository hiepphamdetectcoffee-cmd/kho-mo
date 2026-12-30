import { AdSense } from "@/components/AdSense";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { itemListSchema } from "@/lib/seo";
import { Hero, type Slide } from "@/components/Hero";
import { Grid } from "@/components/AppTile";
import type { App } from "@/lib/github";
import { catalogAll, catalogFeatured, catalogPlatform, catalogSponsored } from "@/lib/catalog";
import { loadCollection } from "@/lib/collections";
import { PLATFORMS, PLATFORM_ORDER, type PlatformId } from "@/lib/platforms";
import { AdSlot } from "@/components/AdSlot";

export const revalidate = 3600; // admin changes show up at once: the admin actions revalidate

export const metadata: Metadata = { title: { absolute: "Repo Xịn — Kho app mã nguồn mở cho người Việt" }, alternates: { canonical: "/" } };

const slides: Slide[] = [
  { over: "Repo Xịn", title: "{count} app mã nguồn mở, tải thẳng từ tác giả", cta: "Khám phá ngay", href: "/categories", bg: "linear-gradient(130deg,#0a0f1c 0%,#12265e 58%,#2451e6 100%)", tags: ["Miễn phí", "Mã nguồn mở", "Tiếng Việt"] },
  { over: "Windows", title: "App Windows miễn phí, không quảng cáo rác", cta: "Xem app Windows", href: "/platform/windows", bg: "linear-gradient(130deg,#0b2a4a,#0e7cc4)" },
  { over: "Android", title: "Thay app đóng bằng app mã nguồn mở", cta: "Xem app Android", href: "/platform/android", bg: "linear-gradient(130deg,#123524,#1d9e6b)" },
  { over: "Web tự host", title: "Tự chạy dịch vụ của riêng bạn", cta: "Xem web tự host", href: "/platform/web", bg: "linear-gradient(130deg,#3a1030,#c22a5c)" },
  { over: "Linux", title: "App desktop mã nguồn mở cho Linux", cta: "Xem app Linux", href: "/platform/linux", bg: "linear-gradient(130deg,#101828,#475467)" },
];

const load = (id: PlatformId): App[] => catalogPlatform(id, 8);

export default async function Home() {
  await ensureRuntime();
  const lists = await Promise.all(PLATFORM_ORDER.map(load));
  const total = catalogAll().length.toLocaleString("vi-VN");
  const heroSlides = slides.map((s) => ({ ...s, title: s.title.replace("{count}", total) }));
  const picks = catalogFeatured(8);
  const sponsored = catalogSponsored(4);
  const skills = (await loadCollection("agent-skills")).slice(0, 8);
  const skillTotal = (await loadCollection("agent-skills")).length;
  return (
    <>
      <JsonLd data={itemListSchema("App mã nguồn mở nổi bật", lists.flat(), "/")} />
      <AdSense />
      <Hero slides={heroSlides} />
      <div className="rx-marquee" aria-hidden="true"><div className="rx-marquee-track"><span>{total} app mã nguồn mở ✦ Tải thẳng từ tác giả ✦ Không quảng cáo rác ✦ Android · iOS · Windows · macOS · Linux · Web ✦&nbsp;</span><span>{total} app mã nguồn mở ✦ Tải thẳng từ tác giả ✦ Không quảng cáo rác ✦ Android · iOS · Windows · macOS · Linux · Web ✦&nbsp;</span></div></div>
      {sponsored.length > 0 && (
        <section className="sec" id="sponsored">
          <div className="sec-h"><h2>Tài trợ</h2><span style={{ fontSize: 13 }}>Vị trí trả phí, ghi nhãn rõ ràng</span></div>
          <Grid apps={sponsored} />
        </section>
      )}
      {picks.length > 0 && (
        <section className="sec" id="picks">
          <div className="sec-h"><h2>Repo Xịn chọn lọc</h2></div>
          <Grid apps={picks} />
        </section>
      )}
      {skills.length > 0 && (
        <section className="sec" id="skill-ai">
          <div className="sec-h">
            <h2>Skill AI</h2>
            <Link className="link" href="/agent-skills">Xem {skillTotal.toLocaleString("vi-VN")} repo skill</Link>
          </div>
          <Grid apps={skills} bare />
        </section>
      )}
      {PLATFORM_ORDER.map((id, k) => (
        <div key={id}>
        <section className="sec" id={id}>
          <div className="sec-h">
            <h2>{PLATFORMS[id].label}</h2>
            <Link className="link" href={`/platform/${id}`}>Tất cả app {PLATFORMS[id].label}</Link>
          </div>
          <Grid apps={lists[k]} platform={id} />
        </section>
        {k === 1 && <AdSlot label="Vị trí quảng cáo trong danh sách" />}
        </div>
      ))}
    </>
  );
}
