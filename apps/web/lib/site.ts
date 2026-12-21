/** Kho Mở — fork tiếng Việt của GetFoss (MIT, Setups Works). Giữ thông báo bản quyền gốc trong LICENSE. */
export const SITE = {
  name: "Kho Mở",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.NODE_ENV === "production" ? "https://khomo.vn" : "http://localhost:3000")).replace(/\/$/, ""),
  tagline: "Kho app mã nguồn mở cho người Việt",
  repo: "https://github.com/Setups-Works/getfoss",
  email: "",
  updated: "21 tháng 12 năm 2026",
  products: [] as string[],
};
