import Link from "@/components/Link";
import { Sidebar } from "@/components/Sidebar";
import { Header } from "@/components/Header";
import { ToTop } from "@/components/ToTop";
import { MobileNav } from "@/components/MobileNav";
import { JsonLd } from "@/components/JsonLd";
import { siteSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { Analytics } from "@/components/Analytics";
import { StarPrompt } from "@/components/StarPrompt";
import { Translator } from "@/components/Translator";
import { CookieConsent } from "@/components/CookieConsent";
import { CoffeeButton } from "@/components/CoffeeButton";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteSchema()} />
      <Sidebar />
      <main className="wrap">
        <Header repo={SITE.repo || undefined} />
        {children}
        <footer className="site-foot">
          <Link href="/categories">Danh mục</Link><Link href="/submit">Gửi app</Link><Link href="/sponsor">Quảng cáo</Link><Link href="/about">Giới thiệu</Link><Link href="/privacy">Chính sách riêng tư</Link><Link href="/terms">Điều khoản</Link><Link href="/contact">Liên hệ</Link><span>© 2026 Sườn studio. Dữ liệu catalog kế thừa dự án mã nguồn mở GetFoss (MIT).</span>
        </footer>
      </main>
      <MobileNav />
      <CookieConsent />
      <ToTop />
      <CoffeeButton />
      <Translator />
      <Analytics />
      {SITE.repo && <StarPrompt repo={SITE.repo} />}
    </>
  );
}
