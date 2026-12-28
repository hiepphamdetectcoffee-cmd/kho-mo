import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/refund" }, description: "Chính sách hoàn tiền của Repo Xịn: trang miễn phí, không bán hàng trực tiếp và không thu tiền người dùng.", title: "Chính sách hoàn tiền" };

export default function Refund() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Chính sách hoàn tiền", url: abs("/refund") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Hoàn tiền", path: "/refund" }])]} />
      <h1>Chính sách hoàn tiền</h1>
      <p className="lead">Repo Xịn là trang miễn phí do Sườn studio vận hành. Cập nhật lần cuối {SITE.updated}.</p>

      <h2>Không bán hàng trực tiếp</h2>
      <p>Repo Xịn không bán app, không thu phí tải và không có cổng thanh toán trên trang này. Mọi app trong kho đều tải miễn phí thẳng từ tác giả trên GitHub. Vì vậy không có giao dịch mua hàng nào để hủy hay hoàn tiền tại đây.</p>

      <h2>Nếu bạn bị trừ tiền ở nơi khác</h2>
      <p>Nếu bạn đã thanh toán cho một dịch vụ bên ngoài sau khi bấm vào quảng cáo hoặc link trên Repo Xịn, giao dịch đó thuộc về nhà cung cấp dịch vụ ấy và chịu điều khoản của họ. Hãy liên hệ trực tiếp nhà cung cấp để yêu cầu hoàn tiền.</p>

      <h2>Quảng cáo và hợp tác</h2>
      <p>Các thỏa thuận quảng cáo hoặc hợp tác với Sườn studio (nếu có) được trao đổi riêng qua email và ghi rõ điều kiện hủy/hoàn trong thỏa thuận đó. Xem trang <Link href="/sponsor">Quảng cáo cùng Sườn studio</Link>.</p>

      <h2>Liên hệ</h2>
      <p>Thắc mắc thêm, viết cho <a href={`mailto:${SITE.email}`}>{SITE.email}</a> hoặc xem trang <Link href="/contact">Liên hệ</Link>.</p>
    </article>
  );
}
