import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SubmitChecker } from "@/components/SubmitChecker";

export const metadata: Metadata = { alternates: { canonical: "/submit" }, description: "Kiểm tra kho mã GitHub của bạn có đủ điều kiện lên Repo Xịn tự động hay không.", title: "Gửi app" };

export default function Submit() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Gửi app", url: abs("/submit") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Gửi app", path: "/submit" }])]} />
      <h1>Gửi app</h1>
      <p className="lead">Không cần điền biểu mẫu: Repo Xịn tự tìm app trên GitHub mỗi ngày. Dán kho mã của bạn để xem có đủ điều kiện không.</p>
      <SubmitChecker />
      <h2>Điều kiện lên kho</h2>
      <ul>
        <li>Kho mã công khai, đang hoạt động, không phải bản sao (fork).</li>
        <li>Giấy phép mã nguồn mở (MIT, GPL, Apache-2.0…).</li>
        <li>Bản phát hành GitHub có file cài đính kèm: <code>.apk</code>, <code>.ipa</code>, <code>.exe</code>/<code>.msi</code>, <code>.dmg</code>/<code>.pkg</code>, <code>.AppImage</code>/<code>.deb</code>/<code>.rpm</code>/<code>.flatpak</code>/<code>.snap</code>.</li>
        <li>Chủ đề (topic) nói rõ nền tảng như <code>android-app</code>, <code>windows-app</code>, <code>self-hosted</code>, và đủ sao để được phát hiện.</li>
        <li>App nhạy cảm (proxy/VPN, truyện lậu, chặn quảng cáo, xâm nhập, torrent) không được lên kho.</li>
      </ul>
    </article>
  );
}
