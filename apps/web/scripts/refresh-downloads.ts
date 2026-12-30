/**
 * Re-reads the latest release of every app already in data/catalog.json and picks its download files again.
 * Unlike `npm run ingest` it never adds or removes apps, so imported ones stay.
 *   npm run refresh:downloads       (reads GITHUB_TOKEN from .env.local, or the environment)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { type App } from "../lib/github";
import { reposBatch } from "../lib/graphql";
import { pickAsset, type PlatformId } from "../lib/platforms";

const PATH = "data/catalog.json";
const GROUP = 100; // repos per worker turn; reposBatch splits them into requests

async function main() {
  if (!process.env.GITHUB_TOKEN && !process.env.GITHUB_APP_ID) throw new Error("GITHUB_TOKEN is required");
  const catalog = JSON.parse(readFileSync(PATH, "utf8")) as { generatedAt: string; apps: App[] };
  const groups = Array.from({ length: Math.ceil(catalog.apps.length / GROUP) }, (_, i) => catalog.apps.slice(i * GROUP, (i + 1) * GROUP));
  let read = 0, changed = 0;
  const apps: App[] = [];
  // one request at a time: GitHub answers 403 to several at once
  for (const group of groups) {
    const names = group.map((a) => a.fullName);
    let got = await reposBatch(names);
    for (let retry = 1; retry <= 3 && got.size < names.length * 0.8; retry++) {
      await new Promise((ok) => setTimeout(ok, 60_000));
      got = await reposBatch(names); // answers already received come from the cache
    }
    read += got.size;
    console.log(`  ${read}/${catalog.apps.length}`);
    apps.push(...group.map((a): App => {
      const fresh = got.get(a.fullName.toLowerCase())?.app;
      // no answer, or a newest release without installers: keep what is recorded, minus files for the wrong platform
      const files = fresh?.downloads ?? Object.fromEntries(Object.entries(a.downloads ?? {}).filter(([id, d]) => d.file && pickAsset([d], id as PlatformId)));
      const web = a.downloads?.web;
      const downloads = Object.keys(files).length || !web ? files : { web };
      const version = fresh?.downloads ? fresh.version : a.version;
      if (JSON.stringify([a.version, a.downloads]) === JSON.stringify([version, downloads])) return a;
      changed++;
      return { ...a, version, downloads };
    }));
  }
  if (read < catalog.apps.length * 0.9) throw new Error(`GitHub answered for only ${read} of ${catalog.apps.length} apps; catalog left as it was`);
  writeFileSync(PATH, JSON.stringify({ ...catalog, apps }));
  console.log(`wrote ${PATH}: ${apps.length} apps, ${changed} changed`);
}

main().catch((e) => { console.error(e); process.exit(1); });
