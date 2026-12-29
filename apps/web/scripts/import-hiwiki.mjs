#!/usr/bin/env node
/**
 * Gộp repo từ hiwiki (https://git.hiwiki.org/zh-CN — "GitHub 开源软件商店")
 * vào data/catalog.json của Repo Xịn.
 *
 * Cách lấy dữ liệu (đã khảo sát 2026-12-29):
 *  - hiwiki không có API danh sách công khai; robots.txt cho phép /, sitemap
 *    công khai liệt kê mọi trang /zh-CN/repo/{owner}/{repo}.
 *  - Script tải sitemap đúng 1 request, trích slug owner/repo, khử trùng với
 *    catalog hiện có, rồi lấy metadata gốc từ GitHub GraphQL (dữ liệu công
 *    khai) qua `gh api graphql` — batch 25 repo/request như lib/graphql.ts.
 *  - Chỉ giữ repo có ít nhất 1 file cài đặt trong latest release (pickAsset
 *    tương đương lib/github.ts) hoặc có homepage (xếp vào downloads.web,
 *    giống ingest.ts xếp repo web không có file cài).
 *  - Danh sách slug nguồn + thống kê lần chạy ghi vào data/hiwiki-source.json
 *    để ghi nguồn và chạy lại được (vd sau khi `npm run ingest` dựng lại
 *    catalog từ đầu thì chạy lại script này để gắn hiwiki trở lại).
 *
 * Chạy:  npm run import:hiwiki            (trong apps/web; cần `gh` đã đăng nhập)
 *        node scripts/import-hiwiki.mjs --dry-run --limit 50   (thử, không ghi)
 *
 * Không sửa tay catalog.json: script này là đường ghi duy nhất cho phần hiwiki.
 * Kết quả fetch được cache 24h ở thư mục tạm của hệ điều hành, nên nếu chạm
 * rate limit giữa chừng, chạy lại sẽ tiếp tục từ chỗ đã lấy thay vì lấy lại.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const WEB_DIR = join(dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = join(WEB_DIR, "data", "catalog.json");
const SOURCE_PATH = join(WEB_DIR, "data", "hiwiki-source.json");
const CACHE_PATH = join(tmpdir(), "repoxin-hiwiki-cache.json");
const SITEMAP_URL = "https://git.hiwiki.org/__sitemap__/zh-CN.xml";
const SOURCE_URL = "https://git.hiwiki.org/zh-CN";
const USER_AGENT = "RepoXin-catalog-import/1.0 (catalog merge; contact via repoxinvn.ai.studio)";
const BATCH = 25; // như lib/graphql.ts: hơn nữa dễ chạm RESOURCE_LIMITS_EXCEEDED
const SLEEP_MS = 300;
const SAFE = /^[\w.-]+$/;

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const LIMIT = (() => {
  const i = args.indexOf("--limit");
  return i >= 0 ? Number(args[i + 1]) || 0 : 0;
})();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- pickAsset tương đương lib/github.ts + regex nền tảng của
// --- packages/shared/src/platforms.ts (giữ đồng bộ khi sửa bên kia).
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

/** Một request GraphQL qua gh. NOT_FOUND từng alias là bình thường (repo đã đổi tên/xoá). */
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

/** Node GraphQL -> App đúng schema catalog (icon/screenshots/installs để trống:
 *  trang chi tiết tự lấy icon từ README lúc render, tránh nghìn request phụ). */
function toApp(n) {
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
  if (!Object.keys(downloads).length && homepage) {
    downloads.web = { url: homepage, name: "Website", size: 0, file: false };
  }
  const lic = n.licenseInfo?.spdxId;
  return {
    owner: n.owner.login,
    name: n.name,
    fullName: n.nameWithOwner,
    description: (n.description ?? "").trim(),
    stars: n.stargazerCount,
    forks: n.forkCount,
    license: lic && lic !== "NOASSERTION" ? lic : "",
    topics: (n.repositoryTopics?.nodes ?? []).map((t) => t.topic.name),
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

/** Fetch một chunk slug vào `out` (Map slugLower -> App | null nếu không tồn tại). */
async function fetchInto(chunk, out) {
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
      await fetchInto(chunk.slice(0, half), out);
      await sleep(SLEEP_MS);
      await fetchInto(chunk.slice(half), out);
      return;
    }
    throw e;
  }
  chunk.forEach((f, k) => {
    const n = data[`r${k}`];
    out.set(f.toLowerCase(), n ? toApp(n) : null);
  });
}

async function main() {
  const t0 = Date.now();
  const catalog = JSON.parse(readFileSync(CATALOG_PATH, "utf8"));
  const existing = new Set(catalog.apps.map((a) => a.fullName.toLowerCase()));
  console.log(`catalog hiện có: ${catalog.apps.length} app`);

  // 1 request duy nhất tới hiwiki: sitemap công khai.
  const res = await fetch(SITEMAP_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`sitemap ${SITEMAP_URL}: HTTP ${res.status}`);
  const xml = await res.text();
  const slugs = [];
  const seenSlug = new Set();
  for (const m of xml.matchAll(/<loc>https:\/\/git\.hiwiki\.org\/zh-CN\/repo\/([^/<]+)\/([^/<]+)<\/loc>/g)) {
    let owner, repo;
    try {
      owner = decodeURIComponent(m[1]);
      repo = decodeURIComponent(m[2]);
    } catch {
      continue;
    }
    if (!SAFE.test(owner) || !SAFE.test(repo)) continue;
    const slug = `${owner}/${repo}`;
    if (seenSlug.has(slug.toLowerCase())) continue;
    seenSlug.add(slug.toLowerCase());
    slugs.push(slug);
  }
  console.log(`sitemap hiwiki: ${slugs.length} slug repo`);

  const dup = slugs.filter((s) => existing.has(s.toLowerCase()));
  let fresh = slugs.filter((s) => !existing.has(s.toLowerCase()));
  console.log(`trùng catalog hiện có: ${dup.length}; repo mới cần lấy metadata: ${fresh.length}`);
  if (LIMIT) fresh = fresh.slice(0, LIMIT);

  // Cache 24h để chạy lại sau rate limit không phải lấy lại từ đầu.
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
      await fetchInto(todo.slice(i, i + BATCH), fetched);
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

  const stats = { notFound: 0, noDownload: 0, fileDownload: 0, webOnly: 0, archived: 0, fork: 0, renamedDup: 0 };
  const added = [];
  const addedSeen = new Set();
  for (const s of fresh) {
    const a = fetched.get(s.toLowerCase());
    if (!a) { stats.notFound++; continue; }
    // Slug hiwiki có thể là tên cũ: GitHub trả fullName canonical khác slug,
    // nên phải khử trùng theo fullName thật, không chỉ theo slug.
    const canonical = a.fullName.toLowerCase();
    if (existing.has(canonical) || addedSeen.has(canonical)) { stats.renamedDup++; continue; }
    addedSeen.add(canonical);
    if (!Object.keys(a.downloads).length) { stats.noDownload++; continue; }
    if (a.downloads.web) stats.webOnly++; else stats.fileDownload++;
    if (a._archived) stats.archived++;
    if (a._fork) stats.fork++;
    const { _archived, _fork, ...app } = a;
    added.push(app);
  }
  console.log(
    `repo mới: thêm ${added.length} (có file cài ${stats.fileDownload}, chỉ web/homepage ${stats.webOnly}); ` +
    `loại ${stats.noDownload} vì không có bản cài/homepage; không tồn tại ${stats.notFound}; ` +
    `slug tên cũ trùng repo đã có ${stats.renamedDup}; ` +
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
  writeFileSync(
    SOURCE_PATH,
    JSON.stringify(
      {
        source: SOURCE_URL,
        sitemap: SITEMAP_URL,
        note: "Slug repo lấy từ sitemap công khai của hiwiki; metadata lấy từ GitHub GraphQL. Chạy lại: npm run import:hiwiki (apps/web).",
        fetchedAt: now,
        slugCount: slugs.length,
        duplicateCount: dup.length,
        addedCount: added.length,
        excludedNoDownload: stats.noDownload,
        notFoundCount: stats.notFound,
        slugs,
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`✓ đã ghi data/catalog.json (${apps.length} app) + data/hiwiki-source.json trong ${Math.round((Date.now() - t0) / 1000)}s`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
