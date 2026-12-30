"use client";
import Link from "@/components/Link";
import { useBarePath } from "@/lib/useLocale";
import { useState } from "react";
import { Icon } from "./Icon";
import { SITE } from "@/lib/site";

export const LogoMark = ({ size = 36 }: { size?: number }) => (
  <svg className="i logo-mark" viewBox="0 0 24 24" style={{ width: size, height: size }} aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="var(--ink)" stroke="none" />
    <path d="M8.5 8 5.8 12l2.7 4M15.5 8l2.7 4-2.7 4" stroke="var(--lime)" strokeWidth="2.1" fill="none" />
    <circle cx="12" cy="12" r="1.35" fill="var(--coral)" stroke="none" />
  </svg>
);

const ITEMS = [
  { href: "/platform/android", icon: "android", label: "Android", rail: true },
  { href: "/platform/ios", icon: "ios", label: "iOS", rail: true },
  { href: "/platform/windows", icon: "windows", label: "Windows" },
  { href: "/platform/macos", icon: "macos", label: "macOS" },
  { href: "/platform/linux", icon: "linux", label: "Linux" },
  { href: "/platform/web", icon: "web", label: "Web tự host" },
  { href: "/command-line", icon: "terminal", label: "Dòng lệnh" },
  { href: "/agent-skills", icon: "sparkle", label: "Skill AI" },
  { href: "/guides", icon: "book", label: "Hướng dẫn" },
];

export function Sidebar() {
  const path = useBarePath();
  const [mob, setMob] = useState(path.startsWith("/platform/android") || path.startsWith("/platform/ios"));
  const on = (p: string) => path === p;
  return (
    <aside className="side">
      <Link className="brand" href="/" aria-label="Repo Xịn — trang chủ">
        <LogoMark />
        <span className="brand-t" translate="no">Repo <b>Xịn</b></span>
      </Link>
      <nav aria-label="Nền tảng">
        <Link href="/" className={"nav-i" + (on("/") ? " active" : "")}><Icon n="home" /><span className="lbl">Khám phá</span></Link>

        {/* desktop: expandable Mobile group */}
        <button className={"nav-i desk" + (mob ? " open" : "")} onClick={() => setMob(!mob)} aria-expanded={mob}>
          <Icon n="mobile" /><span className="lbl">Di động</span><span className="ch"><Icon n="chevron" size={20} /></span>
        </button>
        <div translate="no" className={"sub desk" + (mob ? " open" : "")}>
          <Link href="/platform/android" className={on("/platform/android") ? "active" : ""}>Android</Link>
          <Link href="/platform/ios" className={on("/platform/ios") ? "active" : ""}>iOS</Link>
        </div>

        {/* rail / bottom bar: flat items */}
        {ITEMS.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={"nav-i" + (it.rail ? " flat" : "") + (on(it.href) ? " active" : "")}
          >
            <Icon n={it.icon} /><span className="lbl" translate={/^\/platform\/(?!web)/.test(it.href) ? "no" : undefined}>{it.label}</span>
          </Link>
        ))}
        <Link href="/categories" className={"nav-i" + (on("/categories") ? " active" : "")}><Icon n="fa-list" /><span className="lbl">Danh mục</span></Link>
        <Link href="/get-app" className={"nav-i get" + (on("/get-app") ? " active" : "")}><Icon n="download" /><span className="lbl">Repo Xịn trên web</span></Link>
        <Link href="/sponsor" className={"nav-i sponsor-nav" + (on("/sponsor") ? " active" : "")}><Icon n="heart" /><span className="lbl">Quảng cáo</span></Link>
      </nav>
      <div className="foot">
        <Link href="/guides">Hướng dẫn</Link> , <Link href="/about">Giới thiệu</Link> , <Link href="/privacy">Riêng tư</Link> , <Link href="/terms">Điều khoản</Link> , <Link href="/contact">Liên hệ</Link> , <Link href="/submit">Gửi app</Link> , <Link href="/sponsor">Quảng cáo</Link>
      </div>
    </aside>
  );
}
