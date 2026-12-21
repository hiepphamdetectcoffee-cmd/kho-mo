import { AdSense } from "@/components/AdSense";
import { ensureRuntime } from "@/lib/admin/runtime";
import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { itemListSchema } from "@/lib/seo";
import { Hero, type Slide } from "@/components/Hero";
import { Grid } from "@/components/AppTile";
import type { App } from "@/lib/github";
import { catalogFeatured, catalogPlatform, catalogSponsored } from "@/lib/catalog";
import { PLATFORMS, PLATFORM_ORDER, type PlatformId } from "@/lib/platforms";
import { HouseTools } from "@/components/HouseTools";
import { AdSlot } from "@/components/AdSlot";

export const revalidate = 3600; // admin changes show up at once: the admin actions revalidate

export const metadata: Metadata = { title: { absolute: "Kho Mở: kho app mã nguồn mở cho người Việt" }, alternates: { canonical: "/" } };

const slides: Slide[] = [
  { over: "Kho Mở", title: "App mã nguồn mở, tải thẳng từ tác giả", cta: "Khám phá ngay", href: "/platform/windows", bg: "linear-gradient(135deg,#223626,#166534)", tags: ["Miễn phí", "Mã nguồn mở", "Tiếng Việt"] },
  { over: "Tool nhà Kho Mở", title: "Chữ Tay Việt: gõ chữ, ra vở viết tay", cta: "Dùng thử ngay", href: "/about#tool-nha", bg: "linear-gradient(135deg,#fbe9dd,#f5d7bd)", light: true, tags: ["16 font tay", "Dấu tiếng Việt", "Xuất PNG/PDF"] },
  { over: "Windows", title: "App Windows miễn phí, không quảng cáo rác", cta: "Xem app Windows", href: "/platform/windows", bg: "linear-gradient(135deg,#14532d,#166534)" },
  { over: "Android", title: "Thay app đóng bằng app mã nguồn mở", cta: "Xem app Android", href: "/platform/android", bg: "linear-gradient(135deg,#2F7D32,#66B53F)" },
  { over: "Web tự host", title: "Tự chạy dịch vụ của riêng bạn", cta: "Xem web tự host", href: "/platform/web", bg: "linear-gradient(160deg,#3d2a1e,#c2410c)" },
  { over: "Linux", title: "App desktop mã nguồn mở cho Linux", cta: "Xem app Linux", href: "/platform/linux", bg: "linear-gradient(160deg,#223626,#3f6212)" },
];

const load = (id: PlatformId): App[] => catalogPlatform(id, 8);

export default async function Home() {
  await ensureRuntime();
  const lists = await Promise.all(PLATFORM_ORDER.map(load));
  const picks = catalogFeatured(8);
  const sponsored = catalogSponsored(4);
  return (
    <>
      <JsonLd data={itemListSchema("App mã nguồn mở nổi bật", lists.flat(), "/")} />
      <AdSense />
      <Hero slides={slides} />
      <HouseTools />
      {sponsored.length > 0 && (
        <section className="sec" id="sponsored">
          <div className="sec-h"><h2>Tài trợ</h2><span style={{ fontSize: 13 }}>Vị trí trả phí, ghi nhãn rõ ràng</span></div>
          <Grid apps={sponsored} />
        </section>
      )}
      {picks.length > 0 && (
        <section className="sec" id="picks">
          <div className="sec-h"><h2>Kho Mở chọn lọc</h2></div>
          <Grid apps={picks} />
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
