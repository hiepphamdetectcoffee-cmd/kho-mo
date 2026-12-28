import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} — Kho app mã nguồn mở cho người Việt`,
    short_name: SITE.name,
    description: SITE.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2451e6",
    categories: ["utilities", "productivity", "developer tools"],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
    shortcuts: [
      { name: "Android apps", url: "/platform/android" },
      { name: "Search", url: "/search" },
      { name: "Submit your app", url: "/submit" },
    ],
  };
}
