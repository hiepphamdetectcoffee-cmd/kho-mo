import type { Metadata } from "next";
import Link from "@/components/Link";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { abs, breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/get-app" }, description: "Repo Xịn dùng ngay trên trình duyệt: tìm và tải app mã nguồn mở thẳng từ tác giả, không cần cài thêm ứng dụng.", title: "Repo Xịn trên web" };

export default function GetApp() {
  return (
    <article className="prose">
      <JsonLd data={[breadcrumbSchema([{ name: "Trang chủ", path: "/" }, { name: "Repo Xịn trên web", path: "/get-app" }]), { "@context": "https://schema.org", "@type": "WebPage", name: "Repo Xịn trên web", url: abs("/get-app") }]} />
      <h1>Repo Xịn dùng ngay trên web</h1>
      <p className="lead">Repo Xịn không có ứng dụng riêng phải cài đặt. Mở trang trên điện thoại hay máy tính, tìm app bạn cần và tải thẳng file chính thức từ tác giả trên GitHub.</p>

      <div className="get-btns">
        <Link className="btn-dl" href="/"><Icon n="search" size={20} />Khám phá kho app</Link>
        <Link className="btn-2" href="/categories"><Icon n="fa-list" size={20} />Xem danh mục</Link>
      </div>

      <h2>Cách tải app an toàn</h2>
      <ul>
        <li>Mở trang của app, đọc giấy phép và bản phát hành mới nhất trước khi tải.</li>
        <li>Nút Tải dẫn thẳng về file của tác giả trên GitHub, Repo Xịn không đóng gói lại.</li>
        <li>Trên Android, hệ điều hành sẽ hỏi bạn cho phép trình duyệt cài ứng dụng — chỉ đồng ý khi bạn tin tưởng dự án.</li>
        <li>Thêm trang vào màn hình chính của điện thoại để mở nhanh như một ứng dụng.</li>
      </ul>

      <h2>Trang chị em của Sườn studio</h2>
      <p><a href="https://motionpromptvn.ai.studio" target="_blank" rel="noopener noreferrer">MotionPrompt VN</a> — kho prompt video AI: xem video mẫu, đọc nguyên văn prompt đã tạo ra nó và sao chép về dùng với mô hình của bạn.</p>
      <p>Muốn app của bạn xuất hiện trên Repo Xịn? Xem trang <Link href="/submit">Gửi app</Link>.</p>
    </article>
  );
}
