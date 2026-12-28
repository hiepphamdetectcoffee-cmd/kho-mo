import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import Link from "@/components/Link";

export const metadata: Metadata = { alternates: { canonical: "/about" }, description: "Repo Xịn tìm, kiểm tra và giới thiệu app mã nguồn mở miễn phí từ bản phát hành GitHub như thế nào.", title: "Giới thiệu" };

export default function About() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "AboutPage", name: "Giới thiệu Repo Xịn", url: abs("/about") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Giới thiệu", path: "/about" }])]} />
      <h1>Giới thiệu Repo Xịn</h1>
      <p className="lead">Repo Xịn là kho app mã nguồn mở cho người Việt, vận hành bởi Sườn studio: một nơi để tìm và tải app miễn phí cho Android, iOS, Windows, macOS, Linux và web.</p>
      <h2>Cách Repo Xịn hoạt động</h2>
      <p>Repo Xịn không lưu trữ file cài đặt. Mỗi ngày hệ thống quét các kho mã công khai trên GitHub, giữ lại những dự án có giấy phép mã nguồn mở rõ ràng và đọc bản phát hành mới nhất để tìm file cài cho từng nền tảng. Nút Tải trên mỗi app dẫn thẳng về file đó trên GitHub, nên bạn luôn nhận bản chính thức của tác giả, không qua trung gian đóng gói lại.</p>
      <h2>App nào được lên kho</h2>
      <ul>
        <li>Kho mã công khai, đang hoạt động, không phải bản sao (fork).</li>
        <li>Có giấy phép mã nguồn mở được công nhận (MIT, Apache-2.0, GPL, BSD…).</li>
        <li>Có bản phát hành tải được cho ít nhất một nền tảng, hoặc là ứng dụng web tự host.</li>
        <li>Repo Xịn loại bỏ app nhạy cảm: proxy/VPN, đọc truyện lậu, chặn quảng cáo, công cụ xâm nhập, torrent và tải nội dung lậu.</li>
      </ul>
      <h2 id="tool-nha">Tool nhà Sườn studio</h2>
      <p>Bên cạnh catalog mã nguồn mở, Sườn studio tự làm một số công cụ cho người Việt, ghi nhãn riêng để phân biệt với app của tác giả khác:</p>
      <ul>
        <li><b>Nhà Sao Lưu</b> — sao lưu iPhone về máy tính Windows, dữ liệu nằm trong tay bạn.</li>
        <li><b>Chữ Tay Việt</b> — gõ chữ, ra vở viết tay: font tay có dấu tiếng Việt, giấy ô ly, xuất PNG/PDF.</li>
        <li><b>MotionPrompt VN</b> — <a href="https://motionpromptvn.ai.studio" target="_blank" rel="noopener noreferrer">kho prompt video AI</a> của Sườn studio.</li>
      </ul>
      <p>Muốn app của bạn lên kho? Xem trang <Link href="/submit">Gửi app</Link>. Thấy thông tin sai? <Link href="/contact">Liên hệ</Link> với Sườn studio.</p>
    </article>
  );
}
