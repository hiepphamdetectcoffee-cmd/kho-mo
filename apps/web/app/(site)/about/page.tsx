import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";
import Link from "@/components/Link";

export const metadata: Metadata = { alternates: { canonical: "/about" }, description: "Kho Mở tìm, kiểm tra và giới thiệu app mã nguồn mở miễn phí từ bản phát hành GitHub như thế nào.", title: "Giới thiệu" };

export default function About() {
  return (
    <article className="prose">
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "AboutPage", name: "Giới thiệu Kho Mở", url: abs("/about") }, breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Giới thiệu", path: "/about" }])]} />
      <h1>Giới thiệu Kho Mở</h1>
      <p className="lead">Kho Mở là kho app mã nguồn mở cho người Việt: một nơi để tìm và tải app miễn phí cho Android, iOS, Windows, macOS, Linux và web.</p>
      <h2>Cách Kho Mở hoạt động</h2>
      <p>Kho Mở không lưu trữ file cài đặt. Mỗi ngày hệ thống quét các kho mã công khai trên GitHub, giữ lại những dự án có giấy phép mã nguồn mở rõ ràng và đọc bản phát hành mới nhất để tìm file cài cho từng nền tảng. Nút Tải trên mỗi app dẫn thẳng về file đó trên GitHub, nên bạn luôn nhận bản chính thức của tác giả, không qua trung gian đóng gói lại.</p>
      <h2>App nào được lên kho</h2>
      <ul>
        <li>Kho mã công khai, đang hoạt động, không phải bản sao (fork).</li>
        <li>Có giấy phép mã nguồn mở được công nhận (MIT, Apache-2.0, GPL, BSD…).</li>
        <li>Có bản phát hành tải được cho ít nhất một nền tảng, hoặc là ứng dụng web tự host.</li>
        <li>Kho Mở loại bỏ app nhạy cảm: proxy/VPN, đọc truyện lậu, chặn quảng cáo, công cụ xâm nhập, torrent và tải nội dung lậu.</li>
      </ul>
      <h2 id="tool-nha">Tool nhà Kho Mở</h2>
      <p>Bên cạnh catalog mã nguồn mở, Kho Mở tự làm một số công cụ cho người Việt, ghi nhãn cam đất “Tool nhà Kho Mở” để phân biệt với app của tác giả khác:</p>
      <ul>
        <li><b>Nhà Sao Lưu</b> — sao lưu iPhone về máy tính Windows, dữ liệu nằm trong tay bạn. Sắp mở bán.</li>
        <li><b>Chữ Tay Việt</b> — gõ chữ, ra vở viết tay: 16 font tay có dấu tiếng Việt, giấy ô ly, viết sai gạch sửa, xuất PNG/PDF. Dùng thử được ngay.</li>
      </ul>
      <p>App của tác giả khác được Kho Mở viết bài giới thiệu tiếng Việt sẽ ghi nhãn xanh lá “Kho Mở giới thiệu”.</p>
      <h2>Nguồn gốc</h2>
      <p>Kho Mở là bản tiếng Việt dựa trên <a href="https://github.com/Setups-Works/getfoss" target="_blank" rel="noreferrer">GetFoss</a> của Setups Works, giấy phép MIT. Tên, giao diện, nội dung tiếng Việt và bộ lọc của Kho Mở là phần riêng; thông báo bản quyền gốc được giữ nguyên trong mã nguồn.</p>
      <p>Muốn app của bạn lên kho? Xem trang <Link href="/submit">Gửi app</Link>. Thấy thông tin sai? <Link href="/contact">Liên hệ</Link> với Kho Mở.</p>
    </article>
  );
}
