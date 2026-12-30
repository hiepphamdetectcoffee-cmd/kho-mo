import raw from "@/data/skills6769.json";

/** Chuyên mục skill của thư viện 6769 Skills, import script gắn topic skill-{id}. */
export const SKILL_TOPICS = ["skill-method","skill-security","skill-design","skill-motion","skill-memory","skill-research","skill-cloud","skill-growth","skill-business","skill-niche","skill-review","skill-docs","skill-dirs","skill-start"];
export const isSkillRepo = (a: { topics?: string[] }) => (a.topics ?? []).some((t) => SKILL_TOPICS.includes(t));
export const skillInstallCmd = (fullName: string) => `npx skills add ${fullName}`;

/** 14 chuyên mục đúng như trang gốc 6769skills, tên tiếng Việt. */
export const SKILL_CATEGORIES: { id: string; label: string; about: string }[] = [
  { id: "method", label: "Phương pháp kỹ thuật", about: "Lên kế hoạch trước khi code, test trước, kiểm chứng trước khi báo xong" },
  { id: "security", label: "Bảo mật", about: "Kiểm toán, bí mật, OWASP, dịch ngược" },
  { id: "design", label: "Thiết kế & frontend", about: "Giao diện có gu: chữ, chuyển động, hệ thống thiết kế" },
  { id: "motion", label: "Video, chuyển động & 3D", about: "Phim giới thiệu, Remotion, Lottie, Blender, Three.js, âm thanh" },
  { id: "memory", label: "Bộ nhớ & tri thức", about: "Bộ não thứ hai, Obsidian, ngữ cảnh sống qua phiên làm việc" },
  { id: "research", label: "Nghiên cứu & web", about: "Nghiên cứu sâu, thu thập dữ liệu, duyệt web, khoa học" },
  { id: "docs", label: "Tài liệu, slide & sơ đồ", about: "Word, PDF, thuyết trình, bảng tính, sơ đồ kiến trúc" },
  { id: "start", label: "Tạo & tìm skill", about: "Viết SKILL.md đầu tiên, kiểm thử và tìm skill có sẵn" },
  { id: "review", label: "Review, test & gỡ lỗi", about: "Ý kiến thứ hai về code, test trình duyệt, tìm nguyên nhân gốc" },
  { id: "business", label: "Sản phẩm, tiền & pháp lý", about: "Quản lý sản phẩm, tài chính, hợp đồng, tìm việc" },
  { id: "growth", label: "Marketing, SEO & viết", about: "Quảng cáo, SEO, mạng xã hội, văn phong như người viết" },
  { id: "niche", label: "Game, ngôn ngữ & ngách", about: "Unity, Godot, Swift, Rust, Rails, dạy học, homelab" },
  { id: "cloud", label: "Nền tảng & nhà cung cấp", about: "Skill chính hãng từ các công ty đứng sau stack của bạn" },
  { id: "dirs", label: "Danh mục & hướng dẫn", about: "Awesome list, sổ đăng ký, chợ skill, sổ tay" },
];
export const skillCategory = (id: string) => SKILL_CATEGORIES.find((c) => c.id === id);

export interface Skill {
  name: string;
  repo: string;
  cat: string;
  desc: string;
  stars: number;
  pushed: string;
  kind: string;
  install: string;
}

// Nhóm nhạy cảm ẩn khỏi hiển thị, cùng bộ lọc AdSense với catalog (lib/vn.ts).
const SENSITIVE = /(proxy|vpn|clash|v2ray|xray|sing-box|manga|ad-?block|pentest|torrent|downloader|yt-dlp|youtube-dl|revanced|iptv|crack|keygen|hentai|ehviewer|成人|破解|翻墙)/i;

type Row = [string, string, string, string, number, string, string];
const ALL: Skill[] = (raw.skills as Row[])
  .map(([name, repo, cat, desc, stars, pushed, kind]) => ({
    name, repo, cat, desc, stars, pushed, kind,
    install: kind === "pack" ? `npx skills add ${repo}` : `npx skills add ${repo} --skill ${name}`,
  }))
  .filter((s) => !SENSITIVE.test(`${s.name} ${s.desc} ${s.repo}`));

export const skillTotal = () => ALL.length;
export const skillCategoryCounts = () => {
  const counts = new Map<string, number>();
  for (const s of ALL) counts.set(s.cat, (counts.get(s.cat) ?? 0) + 1);
  return counts;
};

export type SkillSort = "stars" | "name" | "new";
export function listSkills(opts: { cat?: string; q?: string; sort?: SkillSort }): Skill[] {
  const q = (opts.q ?? "").trim().toLowerCase();
  let out = ALL.filter(
    (s) =>
      (!opts.cat || s.cat === opts.cat) &&
      (!q || `${s.name} ${s.repo} ${s.desc}`.toLowerCase().includes(q)),
  );
  out = [...out].sort(
    opts.sort === "name"
      ? (a, b) => a.name.localeCompare(b.name)
      : opts.sort === "new"
        ? (a, b) => b.pushed.localeCompare(a.pushed) || b.stars - a.stars
        : (a, b) => b.stars - a.stars || a.name.localeCompare(b.name),
  );
  return out;
}
export const topSkills = (n: number) => listSkills({}).slice(0, n);
