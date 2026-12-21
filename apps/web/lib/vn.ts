import type { App } from "./github";

/** App nhạy cảm bị loại khỏi Kho Mở: proxy/VPN, truyện lậu, chặn quảng cáo, pentest, torrent, tải lậu. */
const SENSITIVE = /(proxy|vpn|clash|v2ray|xray|sing-box|manga|ad-?block|pentest|torrent|downloader|yt-dlp|youtube-dl|revanced|iptv|crack|keygen)/i;

export const isSensitive = (a: Pick<App, "name" | "description" | "topics">) =>
  SENSITIVE.test([a.name, a.description ?? "", ...(a.topics ?? [])].join(" "));

/** Mô tả tiếng Việt gốc do Kho Mở tự viết cho nhóm app nổi bật (nội dung gốc cho AdSense). */
export const VN_DESCRIPTIONS: Record<string, string> = {
  "Genymobile/scrcpy": "Điều khiển và chiếu màn hình điện thoại Android lên máy tính qua USB hoặc Wi-Fi, không cần root, độ trễ thấp.",
  "microsoft/PowerToys": "Bộ tiện ích chính chủ Microsoft cho Windows: chia cửa sổ, đổi tên file hàng loạt, xem trước file, ghim cửa sổ luôn trên cùng.",
  "rustdesk/rustdesk": "Điều khiển máy tính từ xa mã nguồn mở, thay thế TeamViewer/AnyDesk, tự host máy chủ riêng được.",
  "immich-app/immich": "Sao lưu ảnh điện thoại về máy chủ của riêng bạn, giao diện giống Google Photos nhưng dữ liệu nằm trong tay bạn.",
  "microsoft/terminal": "Ứng dụng dòng lệnh hiện đại của Microsoft: nhiều tab, chia khung, hỗ trợ PowerShell, CMD và WSL.",
  "louislam/uptime-kuma": "Giám sát website và máy chủ còn sống hay đã sập, báo qua Telegram, email, Discord; tự host rất nhẹ.",
  "ventoy/Ventoy": "Tạo USB cài đặt đa năng: chép file ISO vào USB là khởi động được, không cần format lại mỗi lần đổi bản cài.",
  "netdata/netdata": "Theo dõi sức khỏe máy chủ theo thời gian thực: CPU, RAM, ổ đĩa, mạng, cảnh báo khi có dấu hiệu bất thường.",
  "coollabsio/coolify": "Tự host ứng dụng và website trên máy chủ riêng, giao diện kiểu Vercel/Heroku nhưng chạy trên hạ tầng của bạn.",
  "alacritty/alacritty": "Cửa sổ dòng lệnh tăng tốc GPU, mở nhanh, gõ mượt, cấu hình bằng file văn bản.",
  "Raphire/Win11Debloat": "Gỡ ứng dụng rác và tắt theo dõi trên Windows 11 bằng vài cú bấm, máy nhẹ và sạch hơn.",
  "usememos/memos": "Ghi chú ngắn tự host kiểu dòng thời gian, viết nhanh, gắn thẻ, đồng bộ qua máy chủ của riêng bạn.",
  "marktext/marktext": "Soạn thảo Markdown thấy ngay kết quả, hợp viết tài liệu, ghi chú học tập và bài đăng blog.",
  "tw93/Pake": "Biến bất kỳ trang web nào thành ứng dụng desktop nhẹ, đóng gói bằng Rust thay vì Electron nặng nề.",
  "FiloSottile/mkcert": "Tạo chứng chỉ HTTPS tin cậy cho môi trường phát triển local, hết cảnh báo bảo mật khi test web.",
  "go-gitea/gitea": "Máy chủ Git tự host nhẹ nhàng kiểu GitHub thu nhỏ, chạy tốt trên máy yếu và Raspberry Pi.",
  "appwrite/appwrite": "Nền tảng backend tự host: đăng nhập, cơ sở dữ liệu, lưu file, hàm serverless cho ứng dụng của bạn.",
  "PowerShell/PowerShell": "Shell và ngôn ngữ kịch bản đa nền tảng của Microsoft, tự động hóa công việc trên Windows, Linux, macOS.",
  "WerWolv/ImHex": "Trình xem và sửa file nhị phân (hex editor) hiện đại, dành cho người phân tích file và lập trình hệ thống.",
  "skylot/jadx": "Dịch ngược ứng dụng Android từ file APK ra mã Java/Kotlin để đọc và kiểm tra.",
  "LibreChat-AI/LibreChat": "Giao diện chat AI tự host dùng nhiều mô hình: ChatGPT, Claude, Gemini và mô hình chạy local.",
  "nvm-windows/nvm": "Quản lý nhiều phiên bản Node.js trên Windows, chuyển qua lại bằng một lệnh.",
  "gogs/gogs": "Dịch vụ Git tự host siêu nhẹ, cài trong vài phút, hợp nhóm nhỏ và máy chủ yếu.",
  "siyuan-note/siyuan": "Ghi chú kiến thức cá nhân với liên kết hai chiều, dữ liệu lưu local, đồng bộ mã hóa đầu cuối.",
  "iina/iina": "Trình phát video hiện đại cho macOS, giao diện đẹp, hỗ trợ hầu hết định dạng và phụ đề.",
  "reactive-resume/reactive-resume": "Tạo CV đẹp và xuất PDF miễn phí, nhiều mẫu, dữ liệu của bạn không bị bán cho bên thứ ba.",
  "DayuanJiang/PecoFence": "Gom icon và file trên desktop Windows vào khung kính gọn gàng, tự xếp file mới theo luật.",
};

/** Nhóm chọn lọc trang chủ khi admin chưa chọn tay. */
export const VN_FEATURED = [
  "Genymobile/scrcpy",
  "microsoft/PowerToys",
  "rustdesk/rustdesk",
  "immich-app/immich",
  "louislam/uptime-kuma",
  "ventoy/Ventoy",
  "reactive-resume/reactive-resume",
  "LibreChat-AI/LibreChat",
];
