import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/terms" }, description: "Điều khoản sử dụng Repo Xịn: catalog app mã nguồn mở, miễn trừ trách nhiệm khi tải và yêu cầu gỡ app.", title: "Điều khoản sử dụng" };

export default function Terms() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Điều khoản sử dụng", url: abs("/terms") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Điều khoản", path: "/terms" }])]} />
      <h1>Điều khoản sử dụng</h1>
      <p className="lead">Khi dùng Repo Xịn, bạn đồng ý với các điều khoản dưới đây. Cập nhật lần cuối {SITE.updated}.</p>

      <h2>Repo Xịn là gì</h2>
      <p>Repo Xịn, vận hành bởi Sườn studio, là danh mục giới thiệu phần mềm mã nguồn mở công khai trên GitHub. Trang không lưu trữ file cài đặt: link tải dẫn thẳng tới file do từng dự án phát hành.</p>

      <h2>Không bảo đảm</h2>
      <p>App trong kho không được Sườn studio kiểm định hay bảo chứng. Phần mềm và thông tin được cung cấp “nguyên trạng”, không kèm bảo đảm nào. Hãy kiểm tra dự án và mã nguồn trước khi cài, và tự chịu rủi ro khi sử dụng. Trong phạm vi pháp luật cho phép, Sườn studio không chịu trách nhiệm về thiệt hại phát sinh từ phần mềm trong kho hoặc trang web được liên kết.</p>

      <h2>Giấy phép và thương hiệu</h2>
      <p>Mỗi app thuộc giấy phép của tác giả của nó; giấy phép đó điều chỉnh việc bạn sử dụng app. Tên, biểu tượng, ảnh chụp màn hình và thương hiệu thuộc về chủ sở hữu của chúng. Việc một app xuất hiện trong kho không có nghĩa là có liên kết hay bảo trợ nào.</p>

      <h2>Yêu cầu gỡ app và bản quyền</h2>
      <p>Nếu một mục trong kho xâm phạm quyền của bạn hoặc bạn muốn gỡ xuống, hãy <Link href="/contact">liên hệ</Link> kèm địa chỉ trang và lý do.</p>

      <h2>Quảng cáo</h2>
      <p>Repo Xịn hiển thị quảng cáo của bên thứ ba (Google AdSense) và có thể có vị trí quảng cáo trực tiếp của Sườn studio, luôn ghi nhãn rõ ràng. Nội dung quảng cáo thuộc trách nhiệm của nhà quảng cáo.</p>

      <h2>Thanh toán</h2>
      <p>Repo Xịn miễn phí cho người dùng và không bán hàng trực tiếp trên trang này. Xem <Link href="/refund">chính sách hoàn tiền</Link>.</p>

      <h2>Thay đổi điều khoản</h2>
      <p>Sườn studio có thể cập nhật điều khoản này; việc tiếp tục sử dụng trang đồng nghĩa bạn chấp nhận phiên bản hiện hành.</p>
    </article>
  );
}
