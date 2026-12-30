#!/usr/bin/env node
/**
 * Gộp thư viện skill từ 6769 Skills (https://www.6769skills.com/vi/library/)
 * vào data/catalog.json của Repo Xịn.
 *
 * Cách lấy dữ liệu (đã khảo sát 2026-12-30):
 *  - robots.txt: Allow: / cho mọi agent; Content-Signal: search=yes,
 *    ai-train=no, use=reference (được lập chỉ mục/tham chiếu, không train).
 *  - Trang công khai file máy đọc https://www.6769skills.com/skills.json
 *    ("Catalog for AI agents" ghi ngay trong robots.txt) — script tải đúng
 *    1 request file này. File chứa mọi chuyên mục (method, security,
 *    design, motion, memory, research, docs, start, review, business,
 *    growth, niche, cloud, dirs), mỗi mục là 1 skill kèm repo GitHub,
 *    sao, mô tả, lệnh cài `npx skills add ...`.
 *  - Catalog Repo Xịn tính theo repo (trang chi tiết /app/{owner}/{repo}),
 *    nên script gom các skill theo repo GitHub: 1 repo = 1 app, mô tả lấy
 *    từ pack/GitHub, topics gắn thêm claude-code/ai-agents + chuyên mục
 *    nguồn để xếp vào danh mục AI. Số skill từng repo + lệnh cài ghi vào
 *    data/skills6769-source.json để ghi nguồn.
 *  - Metadata gốc (sao, giấy phép, avatar, topics, release) lấy từ GitHub
 *    GraphQL qua `gh api graphql`, batch 25 repo/request như import-hiwiki.
 *  - Khử trùng với catalog hiện có theo fullName (kể cả slug tên cũ GitHub
 *    trả canonical khác). Nhóm nhạy cảm (pentest/proxy/torrent...) vẫn
 *    vào catalog nhưng bị lib/vn.ts isSensitive ẩn khỏi hiển thị như cũ.
 *
 * Chạy:  npm run import:6769skills        (trong apps/web; cần `gh` đã đăng nhập)
 *        node scripts/import-6769skills.mjs --dry-run --limit 50
 *
 * Idempotent: chạy lại sau ingest/catalog hằng ngày sẽ gắn lại phần skill
 * còn thiếu, repo đã có thì bỏ qua. Cache metadata 24h ở thư mục tạm.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = join(WEB_DIR, "data", "catalog.json");
const SOURCE_PATH = join(WEB_DIR, "data", "skills6769-source.json");
const SKILLS_PATH = join(WEB_DIR, "data", "skills6769.json");
const CACHE_PATH = join(tmpdir(), "repoxin-6769skills-cache.json");
const SKILLS_URL = "https://www.6769skills.com/skills.json";
const SOURCE_URL = "https://www.6769skills.com/vi/library/";
const USER_AGENT = "RepoXin-catalog-import/1.0 (catalog merge; contact via repoxinvn.ai.studio)";
const BATCH = 25;
const SLEEP_MS = 300;
const SAFE = /^[\w.-]+$/;

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const LIMIT = (() => {
  const i = args.indexOf("--limit");
  return i >= 0 ? Number(args[i + 1]) || 0 : 0;
})();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- pickAsset tương đương import-hiwiki/lib/github.ts.
const PLATFORM_ASSET = {
  android: /\.apk$/i,
  ios: /\.ipa$/i,
  windows: /(\.exe|\.msi|\.msix|win(dows)?[-_.]?.*\.zip)$/i,
  macos: /(\.dmg|\.pkg|(mac|darwin|osx).*\.zip)$/i,
  linux: /(\.appimage|\.deb|\.rpm|\.flatpak|\.snap|linux.*\.tar\.(gz|xz))$/i,
};
const JUNK = /(source|src|debug|sha\d*|checksum|\.sig|\.asc|\.sbom|\.blockmap|\.yml|\.txt|\.json)/i;
const pickAsset = (assets, id) => assets.find((a) => PLATFORM_ASSET[id].test(a.name) && !JUNK.test(a.name));

const FRAGMENT = `
fragment R on Repository {
  name nameWithOwner description stargazerCount forkCount url homepageUrl pushedAt isFork isArchived
  licenseInfo { spdxId }
  primaryLanguage { name }
  owner { login avatarUrl }
  repositoryTopics(first: 12) { nodes { topic { name } } }
  latestRelease {
    tagName
    releaseAssets(first: 60) { nodes { name size downloadUrl } }
  }
}`;

class RateLimit extends Error {}
let lastRate = null;

function gql(query) {
  let stdout;
  try {
    stdout = execFileSync("gh", ["api", "graphql", "-f", `query=${query}`], {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (e) {
    stdout = e.stdout?.toString() ?? "";
    if (!stdout.trim().startsWith("{")) {
      const msg = `${e.stderr?.toString() ?? ""} ${e.message}`;
      if (/rate limit/i.test(msg)) throw new RateLimit(msg.trim());
      throw new Error(`gh api graphql failed: ${msg.trim()}`);
    }
  }
  const j = JSON.parse(stdout);
  const errs = j.errors ?? [];
  if (errs.some((e) => e.type === "RATE_LIMITED" || /rate limit/i.test(e.message ?? ""))) {
    throw new RateLimit(errs.map((e) => e.message).join("; "));
  }
  if (errs.some((e) => e.type === "RESOURCE_LIMITS_EXCEEDED")) {
    const err = new Error("RESOURCE_LIMITS_EXCEEDED");
    err.tooBig = true;
    throw err;
  }
  if (!j.data) throw new Error(`graphql: ${errs.map((e) => e.message).join("; ") || "no data"}`);
  if (j.data.rateLimit) lastRate = j.data.rateLimit;
  return j.data;
}

function normalizeHomepage(h) {
  const s = (h ?? "").trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s)) return `https://${s}`;
  return null;
}

/** Node GraphQL + thông tin skill nguồn -> App đúng schema catalog. */
function toApp(n, src) {
  const assets = (n.latestRelease?.releaseAssets?.nodes ?? []).map((a) => ({
    name: a.name,
    size: a.size,
    url: a.downloadUrl,
  }));
  const downloads = {};
  for (const id of Object.keys(PLATFORM_ASSET)) {
    const a = pickAsset(assets, id);
    if (a) downloads[id] = { url: a.url, name: a.name, size: a.size, file: true };
  }
  const homepage = normalizeHomepage(n.homepageUrl);
  if (!Object.keys(downloads).length) {
    // Skill cài bằng `npx skills add {repo}`; không có file release thì
    // xếp web như hiwiki, trỏ homepage hoặc chính repo GitHub.
    downloads.web = { url: homepage ?? n.url, name: "Website", size: 0, file: false };
  }
  const lic = n.licenseInfo?.spdxId;
  const topics = new Set((n.repositoryTopics?.nodes ?? []).map((t) => t.topic.name));
  topics.add("claude-code");
  topics.add("ai-agents");
  for (const c of src.categories) topics.add(`skill-${c}`);
  return {
    owner: n.owner.login,
    name: n.name,
    fullName: n.nameWithOwner,
    description: (n.description ?? "").trim() || src.desc,
    stars: n.stargazerCount,
    forks: n.forkCount,
    license: lic && lic !== "NOASSERTION" ? lic : "",
    topics: [...topics],
    avatar: n.owner.avatarUrl,
    language: n.primaryLanguage?.name ?? null,
    homepage,
    url: n.url,
    pushedAt: n.pushedAt,
    ...(n.latestRelease?.tagName ? { version: n.latestRelease.tagName } : {}),
    downloads,
    _archived: !!n.isArchived,
    _fork: !!n.isFork,
  };
}

async function fetchInto(chunk, byRepo, out) {
  const body = chunk
    .map((f, k) => {
      const [o, n] = f.split("/");
      return `r${k}: repository(owner: "${o}", name: "${n}") { ...R }`;
    })
    .join("\n");
  let data;
  try {
    data = gql(`query { rateLimit { cost remaining resetAt }\n${body} }\n${FRAGMENT}`);
  } catch (e) {
    if (e.tooBig && chunk.length > 1) {
      const half = Math.ceil(chunk.length / 2);
      await fetchInto(chunk.slice(0, half), byRepo, out);
      await sleep(SLEEP_MS);
      await fetchInto(chunk.slice(half), byRepo, out);
      return;
    }
    throw e;
  }
  chunk.forEach((f, k) => {
    const n = data[`r${k}`];
    out.set(f.toLowerCase(), n ? toApp(n, byRepo.get(f.toLowerCase())) : null);
  });
}

async function main() {
  const t0 = Date.now();
  const catalog = JSON.parse(readFileSync(CATALOG_PATH, "utf8"));
  const existing = new Set(catalog.apps.map((a) => a.fullName.toLowerCase()));
  console.log(`catalog hiện có: ${catalog.apps.length} app`);

  // 1 request duy nhất tới 6769skills: file catalog công khai cho AI agent.
  const res = await fetch(SKILLS_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`skills.json ${SKILLS_URL}: HTTP ${res.status}`);
  const data = await res.json();
  const skills = data.skills ?? [];
  console.log(`skills.json (generated ${data.generated}): ${skills.length} mục skill, ${(data.categories ?? []).length} chuyên mục`);

  // Gom theo repo GitHub.
  const byRepo = new Map();
  for (const s of skills) {
    const repo = String(s.repo ?? "").trim();
    const [owner, name] = repo.split("/");
    if (!owner || !name || !SAFE.test(owner) || !SAFE.test(name)) continue;
    const key = repo.toLowerCase();
    let g = byRepo.get(key);
    if (!g) {
      g = { repo, skillCount: 0, categories: new Set(), desc: "", install: s.install ?? "", stars: 0 };
      byRepo.set(key, g);
    }
    g.skillCount++;
    if (s.cat) g.categories.add(s.cat);
    // Mô tả pack (cả repo) ưu tiên hơn mô tả từng skill lẻ.
    if (s.kind === "pack" && s.desc) g.desc = s.desc;
    else if (!g.desc && s.desc) g.desc = s.desc;
    if (s.kind === "pack" && s.install) g.install = s.install;
    g.stars = Math.max(g.stars, s.stars ?? 0);
  }
  for (const g of byRepo.values()) g.categories = [...g.categories];
  console.log(`gom theo repo: ${byRepo.size} repo duy nhất`);

  const dup = [...byRepo.keys()].filter((r) => existing.has(r));
  let fresh = [...byRepo.values()].filter((g) => !existing.has(g.repo.toLowerCase())).map((g) => g.repo);
  console.log(`trùng catalog hiện có: ${dup.length} repo; repo mới cần lấy metadata: ${fresh.length}`);
  if (LIMIT) fresh = fresh.slice(0, LIMIT);

  let cache = { at: 0, apps: {} };
  if (existsSync(CACHE_PATH)) {
    try {
      const c = JSON.parse(readFileSync(CACHE_PATH, "utf8"));
      if (Date.now() - c.at < 86_400_000) cache = c;
    } catch { /* cache hỏng thì bỏ */ }
  }
  const fetched = new Map();
  const todo = [];
  for (const s of fresh) {
    const hit = cache.apps[s.toLowerCase()];
    if (hit !== undefined) fetched.set(s.toLowerCase(), hit);
    else todo.push(s);
  }
  if (fetched.size) console.log(`cache: dùng lại ${fetched.size}, còn phải fetch ${todo.length}`);

  const saveCache = () => {
    for (const [k, v] of fetched) cache.apps[k] = v;
    cache.at = Date.now();
    writeFileSync(CACHE_PATH, JSON.stringify(cache));
  };

  try {
    for (let i = 0; i < todo.length; i += BATCH) {
      await fetchInto(todo.slice(i, i + BATCH), byRepo, fetched);
      saveCache();
      const done = Math.min(i + BATCH, todo.length);
      if (done % 250 < BATCH || done === todo.length) {
        console.log(`  đã lấy ${fetched.size}/${fresh.length} (rateLimit còn ${lastRate?.remaining ?? "?"}, reset ${lastRate?.resetAt ?? "?"})`);
      }
      if (lastRate && lastRate.remaining < 50) {
        throw new RateLimit(`remaining=${lastRate.remaining}, reset ${lastRate.resetAt}`);
      }
      await sleep(SLEEP_MS);
    }
  } catch (e) {
    saveCache();
    if (e instanceof RateLimit) {
      console.error(`✗ Chạm rate limit GitHub sau khi lấy ${fetched.size}/${fresh.length} repo mới. Chưa ghi catalog. Chạy lại sau khi reset (${lastRate?.resetAt ?? "không rõ"}) để tiếp tục từ cache.`);
      process.exit(2);
    }
    throw e;
  }

  const stats = { notFound: 0, fileDownload: 0, webOnly: 0, archived: 0, fork: 0, renamedDup: 0 };
  const added = [];
  const addedSeen = new Set();
  for (const s of fresh) {
    const a = fetched.get(s.toLowerCase());
    if (!a) { stats.notFound++; continue; }
    const canonical = a.fullName.toLowerCase();
    if (existing.has(canonical) || addedSeen.has(canonical)) { stats.renamedDup++; continue; }
    addedSeen.add(canonical);
    if (a.downloads.web) stats.webOnly++; else stats.fileDownload++;
    if (a._archived) stats.archived++;
    if (a._fork) stats.fork++;
    const { _archived, _fork, ...app } = a;
    added.push(app);
  }
  const addedSkills = added.reduce((sum, a) => sum + (byRepo.get(a.fullName.toLowerCase())?.skillCount ?? 0), 0);
  console.log(
    `repo mới: thêm ${added.length} repo (${addedSkills} mục skill; có file cài ${stats.fileDownload}, chỉ web ${stats.webOnly}); ` +
    `không tồn tại ${stats.notFound}; slug tên cũ trùng repo đã có ${stats.renamedDup}; ` +
    `trong số thêm có archived ${stats.archived}, fork ${stats.fork}`,
  );

  const apps = [...catalog.apps, ...added].sort(
    (a, b) => b.stars - a.stars || a.fullName.localeCompare(b.fullName),
  );
  console.log(`catalog sau gộp: ${apps.length} app (${catalog.apps.length} cũ + ${added.length} mới)`);

  if (DRY_RUN) {
    console.log("--dry-run: không ghi file.");
    return;
  }
  const now = new Date().toISOString();
  writeFileSync(CATALOG_PATH, JSON.stringify({ generatedAt: now, apps }));
  // Dữ liệu từng skill cho mục /agent-skills (tính theo skill, chia chuyên mục như trang gốc).
  writeFileSync(
    SKILLS_PATH,
    JSON.stringify({
      generated: data.generated,
      categories: data.categories.map((c) => c.id),
      fields: ["name", "repo", "cat", "desc", "stars", "pushed", "kind"],
      skills: skills.map((s) => [s.name, s.repo, s.cat, s.desc, s.stars, s.pushed, s.kind]),
    }),
  );
  writeFileSync(
    SOURCE_PATH,
    JSON.stringify(
      {
        source: SOURCE_URL,
        skillsJson: SKILLS_URL,
        generated: data.generated,
        note: "skills.json là catalog công khai cho AI agent (robots.txt: Allow /, Content-Signal search=yes, ai-train=no, use=reference). Gom skill theo repo GitHub; metadata lấy từ GitHub GraphQL. Cài skill: npx skills add {repo}. Chạy lại: npm run import:6769skills (apps/web).",
        fetchedAt: now,
        skillCount: skills.length,
        repoCount: byRepo.size,
        duplicateCount: dup.length,
        addedCount: added.length,
        addedSkillCount: addedSkills,
        notFoundCount: stats.notFound,
        categories: data.categories,
        repos: [...byRepo.values()].map((g) => ({
          repo: g.repo,
          skillCount: g.skillCount,
          categories: g.categories,
          install: g.install,
        })),
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`✓ đã ghi data/catalog.json (${apps.length} app) + data/skills6769-source.json trong ${Math.round((Date.now() - t0) / 1000)}s`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
