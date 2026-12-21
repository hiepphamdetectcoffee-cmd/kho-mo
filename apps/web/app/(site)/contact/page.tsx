import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import Link from "@/components/Link";

export const metadata: Metadata = { alternates: { canonical: "/contact" }, description: "Báo link tải sai, app còn thiếu, hoặc yêu cầu gỡ app khỏi Kho Mở.", title: "Liên hệ" };

export default function Contact() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "ContactPage", name: "Liên hệ", url: abs("/contact") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Liên hệ", path: "/contact" }])]} />
      <h1>Liên hệ</h1>
      <p className="lead">Thấy link tải sai, app còn thiếu, hoặc muốn gỡ một app khỏi kho? Cho Kho Mở biết.</p>
      <ul>
        <li><b>Link tải sai hoặc app lỗi thời</b>: gửi tên app và link trang app trên Kho Mở.</li>
        <li><b>App của bạn chưa lên kho</b>: kiểm tra điều kiện ở trang <Link href="/submit">Gửi app</Link> trước.</li>
        <li><b>Yêu cầu gỡ app</b>: nếu bạn là tác giả và không muốn app xuất hiện trên Kho Mở, gửi kèm link kho mã để xác minh.</li>
        <li><b>Tài trợ / quảng cáo</b>: xem trang <Link href="/sponsor">Tài trợ</Link>.</li>
      </ul>
      <p>Kho Mở là dự án nhỏ, phản hồi có thể chậm vài ngày. Cảm ơn bạn đã giúp kho sạch và đúng.</p>
    </article>
  );
}
