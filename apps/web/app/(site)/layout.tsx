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
import { SponsorBar } from "@/components/SponsorBar";
import { CookieConsent } from "@/components/CookieConsent";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={siteSchema()} />
      <Sidebar />
      <main className="wrap">
        <SponsorBar />
        <Header repo={SITE.repo || undefined} />
        {children}
        <footer className="site-foot">
          <Link href="/categories">Danh mục</Link><Link href="/submit">Gửi app</Link><Link href="/sponsor">Tài trợ</Link><Link href="/about">Giới thiệu</Link><Link href="/privacy">Chính sách riêng tư</Link><Link href="/terms">Điều khoản</Link><Link href="/contact">Liên hệ</Link><span>Repo Xịn là bản tiếng Việt dựa trên GetFoss (MIT) của Setups Works.</span>
        </footer>
      </main>
      <MobileNav />
      <CookieConsent />
      <ToTop />
      <Translator />
      <Analytics />
      {SITE.repo && <StarPrompt repo={SITE.repo} />}
    </>
  );
}
