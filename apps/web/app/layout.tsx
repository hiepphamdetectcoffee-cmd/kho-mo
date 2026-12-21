import type { Metadata } from "next";
import "./globals.css";
import { SITE } from "@/lib/site";
import { getSettings } from "@/lib/admin/settings";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f7f3ea" }, { media: "(prefers-color-scheme: dark)", color: "#171512" }],
} as const;

const base: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Kho Mở: kho app mã nguồn mở cho người Việt", template: "%s — Kho Mở" },
  description: "Khám phá và tải app mã nguồn mở miễn phí cho Android, iOS, Windows, macOS, Linux và web. Nút tải dẫn thẳng về bản phát hành chính thức của tác giả trên GitHub.",
  applicationName: SITE.name,
  keywords: ["app mã nguồn mở", "phần mềm miễn phí", "FOSS", "Android APK", "app Windows", "app macOS", "app Linux", "tự host", "GitHub releases", "kho app"],
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/feed.xml", title: "Kho Mở: app mới cập nhật" }] } },
  creator: "Kho Mở",
  publisher: "Kho Mở",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", siteName: SITE.name, locale: "vi_VN", url: "/", images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "technology",
};

/** Adds the Search Console / Bing / AdSense verification tags the admin saved. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    ...base,
    ...(s.googleVerify ? { verification: { google: s.googleVerify } } : {}),
    other: {
      ...(s.bingVerify ? { "msvalidate.01": s.bingVerify } : {}),
      ...(s.adsense ? { "google-adsense-account": s.adsense } : {}),
    },
  };
}

const themeScript = `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;if(Date.now()-localStorage.getItem('gf-sponsor-bar')<6048e5)document.documentElement.dataset.nobar=''}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
