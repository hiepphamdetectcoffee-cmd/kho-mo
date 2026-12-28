import type { Metadata } from "next";
import Link from "@/components/Link";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/privacy" }, description: "Repo Xịn thu thập gì, bên thứ ba nào liên quan, cookie và quảng cáo hoạt động ra sao.", title: "Chính sách riêng tư" };

export default function Privacy() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "WebPage", name: "Chính sách riêng tư", url: abs("/privacy") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Chính sách riêng tư", path: "/privacy" }])]} />
      <h1>Chính sách riêng tư</h1>
      <p className="lead">Repo Xịn không cần tài khoản. Cập nhật lần cuối {SITE.updated}.</p>
      <h2>Repo Xịn thu thập gì</h2>
      <p>Bạn không cần đăng ký để xem và tải app. Repo Xịn chỉ lưu trên trình duyệt của bạn một số lựa chọn giao diện (sáng/tối, ngôn ngữ, đồng ý cookie) bằng bộ nhớ cục bộ. Máy chủ ghi nhật ký truy cập cơ bản (địa chỉ IP, trang đã xem, thời gian) để vận hành và chống lạm dụng, không bán cho bên thứ ba.</p>
      <h2>Cookie và quảng cáo</h2>
      <p>Khi Repo Xịn hiển thị quảng cáo Google AdSense, Google và các đối tác có thể dùng cookie để hiển thị quảng cáo dựa trên lượt truy cập của bạn tới trang này và các trang khác. Bạn có thể tắt quảng cáo cá nhân hóa tại <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Cài đặt quảng cáo của Google</a>. Hộp đồng ý cookie ở lần truy cập đầu cho phép bạn chọn chỉ dùng cookie cần thiết.</p>
      <p>Quảng cáo không bao giờ đặt cạnh nút Tải. Vị trí trả phí (tài trợ) luôn ghi nhãn rõ ràng.</p>
      <h2>Bên thứ ba</h2>
      <ul>
        <li><b>GitHub</b>: nút Tải và ảnh đại diện dự án dẫn tới GitHub; khi bạn bấm tải, chính sách riêng tư của GitHub áp dụng.</li>
        <li><b>Google AdSense</b>: hiển thị quảng cáo như mô tả ở trên, khi quảng cáo được bật.</li>
        <li><b>Nhà cung cấp hạ tầng</b>: máy chủ lưu trữ trang web xử lý nhật ký truy cập như mô tả ở trên.</li>
      </ul>
      <h2>Quyền của bạn</h2>
      <p>Bạn có thể xóa dữ liệu cục bộ bất cứ lúc nào bằng cách xóa dữ liệu trang web trong trình duyệt. Muốn gỡ một app khỏi kho hoặc báo thông tin sai, xem trang <Link href="/contact">Liên hệ</Link>.</p>
      <h2>Thay đổi chính sách</h2>
      <p>Khi chính sách thay đổi, trang này được cập nhật kèm ngày mới. Thay đổi lớn sẽ được thông báo trên trang chủ.</p>
    </article>
  );
}
