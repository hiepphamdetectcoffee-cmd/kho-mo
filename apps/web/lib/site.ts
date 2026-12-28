/** Repo Xịn — kho app mã nguồn mở cho người Việt, vận hành bởi Sườn studio. */
export const SITE = {
  name: "Repo Xịn",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://repoxinvn.ai.studio" : "http://localhost:3000")).replace(/\/$/, ""),
  tagline: "Kho app mã nguồn mở cho người Việt",
  repo: "https://github.com/hiepphamdetectcoffee-cmd/kho-mo",
  email: "hieppham.detectcoffee@gmail.com",
  updated: "28 tháng 12 năm 2026",
  products: [] as string[],
};
