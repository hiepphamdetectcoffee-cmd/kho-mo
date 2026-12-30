import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/site";
import { getSettings } from "@/lib/admin/settings";

// downloaded at build time and served from this site, so the Content-Security-Policy needs no Google address
const font = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600", "700", "800", "900"], display: "swap", variable: "--font-bvp" });

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#edf1f6" }, { media: "(prefers-color-scheme: dark)", color: "#0a0f1c" }],
} as const;

const base: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Repo Xịn — Kho app mã nguồn mở cho người Việt", template: "%s — Repo Xịn" },
  description: "Khám phá và tải app mã nguồn mở miễn phí cho Android, iOS, Windows, macOS, Linux và web. Nút tải dẫn thẳng về bản phát hành chính thức của tác giả trên GitHub.",
  applicationName: SITE.name,
  keywords: ["app mã nguồn mở", "phần mềm miễn phí", "FOSS", "Android APK", "app Windows", "app macOS", "app Linux", "tự host", "GitHub releases", "kho app"],
  alternates: { canonical: "/", types: { "application/rss+xml": [{ url: "/feed.xml", title: "Repo Xịn: app mới cập nhật" }] } },
  creator: "Repo Xịn",
  publisher: "Repo Xịn",
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: { type: "website", siteName: SITE.name, locale: "vi_VN", url: "/", images: ["/og-repoxin-3808.png"] },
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

const themeScript = `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');document.documentElement.dataset.theme=t;}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={font.variable} data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
