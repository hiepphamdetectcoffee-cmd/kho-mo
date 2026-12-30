/**
 * Re-reads the latest release of every app already in data/catalog.json and picks its download files again.
 * `npm run ingest` does this too, and also looks for new apps.
 *   npm run refresh:downloads       (reads GITHUB_TOKEN from .env.local, or the environment)
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { App } from "../lib/github";
import { refreshApps } from "../lib/refresh";

const PATH = "data/catalog.json";

async function main() {
  if (!process.env.GITHUB_TOKEN && !process.env.GITHUB_APP_ID) throw new Error("GITHUB_TOKEN is required");
  const catalog = JSON.parse(readFileSync(PATH, "utf8")) as { generatedAt: string; apps: App[] };
  const total = catalog.apps.length;
  const { apps, read, changed } = await refreshApps(catalog.apps);
  if (read < total * 0.9) throw new Error(`GitHub answered for only ${read} of ${total} apps; catalog left as it was`);
  apps.sort((a, b) => b.stars - a.stars);
  writeFileSync(PATH, JSON.stringify({ ...catalog, apps }));
  console.log(`wrote ${PATH}: ${apps.length} apps, ${changed} changed`);
}

main().catch((e) => { console.error(e); process.exit(1); });
