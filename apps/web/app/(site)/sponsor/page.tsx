import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import Link from "@/components/Link";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/sponsor" }, description: "Đặt quảng cáo và hợp tác cùng Repo Xịn — kho app mã nguồn mở cho người Việt, vận hành bởi Sườn studio.", title: "Quảng cáo cùng Sườn studio" };

export default function Sponsor() {
  return (
    <article className="prose sponsor-page">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Quảng cáo cùng Sườn studio", url: abs("/sponsor") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Quảng cáo", path: "/sponsor" }])]} />
      <h1>Ủng hộ Repo Xịn — Quảng cáo cùng Sườn studio</h1>
      <p className="lead">Repo Xịn là kho app mã nguồn mở miễn phí cho người Việt, vận hành bởi Sườn studio. Trang sống nhờ quảng cáo và hợp tác với các thương hiệu phù hợp với cộng đồng công nghệ.</p>

      <h2>Đặt quảng cáo trên Repo Xịn</h2>
      <p>Nếu bạn có sản phẩm, khóa học, dịch vụ hoặc công cụ hướng tới người dùng yêu công nghệ tại Việt Nam, Sườn studio có thể bố trí vị trí quảng cáo rõ ràng, ghi nhãn minh bạch trên Repo Xịn và trang chị em <a href="https://motionpromptvn.ai.studio" target="_blank" rel="noopener noreferrer">MotionPrompt VN</a> — kho prompt video AI.</p>
      <ul>
        <li>Vị trí quảng cáo ghi nhãn rõ, không đặt cạnh nút Tải để tránh nhầm lẫn.</li>
        <li>Không quảng cáo lừa đảo, cờ bạc, vay nóng hay nội dung vi phạm pháp luật Việt Nam.</li>
        <li>Giá và hình thức: liên hệ để trao đổi theo nhu cầu của bạn.</li>
      </ul>

      <h2>Hợp tác nội dung</h2>
      <p>Bạn là tác giả app mã nguồn mở muốn được giới thiệu bằng tiếng Việt, hoặc muốn cùng làm nội dung hướng dẫn cho cộng đồng? Xem thêm trang <Link href="/submit">Gửi app</Link> rồi nhắn cho Sườn studio.</p>

      <h2>Liên hệ</h2>
      <p>Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. Ghi rõ bạn muốn quảng cáo hay hợp tác, sản phẩm là gì và thời gian dự kiến; Sườn studio sẽ phản hồi trong vài ngày làm việc.</p>
      <p>Repo Xịn không thu tiền của người dùng và không bán hàng trực tiếp trên trang này. Xem thêm <Link href="/refund">chính sách hoàn tiền</Link> và <Link href="/terms">điều khoản sử dụng</Link>.</p>
    </article>
  );
}
