import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import Link from "@/components/Link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/contact" }, description: "Liên hệ Sườn studio: báo link tải sai, app còn thiếu, yêu cầu gỡ app hoặc đặt quảng cáo trên Repo Xịn.", title: "Liên hệ" };

export default function Contact() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "ContactPage", name: "Liên hệ", url: abs("/contact") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Liên hệ", path: "/contact" }])]} />
      <h1>Liên hệ Sườn studio</h1>
      <p className="lead">Thấy link tải sai, app còn thiếu, muốn gỡ một app khỏi kho, hay muốn đặt quảng cáo? Nhắn cho Sườn studio qua email <a href={`mailto:${SITE.email}`}>{SITE.email}</a>.</p>
      <ul>
        <li><b>Link tải sai hoặc app lỗi thời</b>: gửi tên app và link trang app trên Repo Xịn.</li>
        <li><b>App của bạn chưa lên kho</b>: kiểm tra điều kiện ở trang <Link href="/submit">Gửi app</Link> trước.</li>
        <li><b>Yêu cầu gỡ app</b>: nếu bạn là tác giả và không muốn app xuất hiện trên Repo Xịn, gửi kèm link kho mã để xác minh.</li>
        <li><b>Quảng cáo / hợp tác</b>: xem trang <Link href="/sponsor">Quảng cáo cùng Sườn studio</Link>.</li>
      </ul>
      <p>Sườn studio là đội nhỏ, phản hồi có thể chậm vài ngày. Cảm ơn bạn đã giúp kho sạch và đúng.</p>
    </article>
  );
}
