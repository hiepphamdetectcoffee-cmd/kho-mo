/**
 * Updates data/catalog.json — the catalog the site serves: finds new apps, refreshes the recorded ones, and keeps
 * every app that is already there (many were imported and cannot be found by topic).
 *   npm run ingest          (reads GITHUB_TOKEN from .env.local, or the environment)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { discoverPlatform, getIcon, getInstallCommands, getLatestRelease, getScreenshots, pickAsset, pmap, type App, type Download } from "../lib/github";
import { reposBatch } from "../lib/graphql";
import { mergeApp, refreshApps } from "../lib/refresh";
import { PLATFORM_ORDER, type PlatformId } from "../lib/platforms";

const PATH = "data/catalog.json";
const MIN_APPS = 50; // fewer found means GitHub limited us: leave the catalog alone

async function main() {
  if (!process.env.GITHUB_TOKEN && !process.env.GITHUB_APP_ID) console.warn("⚠ No GITHUB_TOKEN / GitHub App: expect rate-limit failures.");
  const t0 = Date.now();
  const recorded = existsSync(PATH) ? (JSON.parse(readFileSync(PATH, "utf8")) as { apps: App[] }).apps : [];

  const apps = new Map<string, App>();
  const web = new Set<string>();
  for (const id of PLATFORM_ORDER) {
    const found = await discoverPlatform(id, 2);
    console.log(`discover ${id.padEnd(8)} ${found.length} repos`);
    for (const a of found) {
      if (!apps.has(a.fullName)) apps.set(a.fullName, a);
      if (id === "web") web.add(a.fullName);
    }
  }

  console.log(`checking releases for ${apps.size} repos (GraphQL, 40 per request)…`);
  const batch = await reposBatch([...apps.keys()]);
  console.log(`  graphql returned ${batch.size}/${apps.size}`);
  let done = 0;
  const out = await pmap([...apps.values()], 8, async (a): Promise<App | null> => {
    const downloads: Partial<Record<PlatformId, Download>> = {};
    const hit = batch.get(a.fullName.toLowerCase());
    const rel = hit ? hit.release : await getLatestRelease(a.owner, a.name); // REST only for repos GraphQL could not return
    if (rel) {
      for (const id of PLATFORM_ORDER) {
        if (id === "web") continue;
        const asset = pickAsset(rel.assets, id);
        if (asset) downloads[id] = { url: asset.url, name: asset.name, size: asset.size, file: true };
      }
    }
    // Web = self-hosted/web apps only. A repo that ships real installers (APK, EXE…) belongs to those platforms.
    if (web.has(a.fullName) && !Object.keys(downloads).length) {
      downloads.web = { url: a.homepage || a.url, name: a.homepage ? "Website" : "Source", size: 0, file: false };
    }
    if (++done % 100 === 0) console.log(`  ${done}/${apps.size}`);
    if (!Object.keys(downloads).length) return null;
    const icon = await getIcon(a.owner, a.name, true);
    const installs = await getInstallCommands(a.owner, a.name); // README via raw.githubusercontent.com
    const screenshots = await getScreenshots(a.owner, a.name, icon);
    return { ...a, version: rel?.tag, downloads, icon, ...(installs.length ? { installs } : {}), ...(screenshots.length ? { screenshots } : {}) };
  });

  const found = out.filter((a): a is App => a !== null);
  if (found.length < MIN_APPS) {
    console.error(`✗ Only ${found.length} apps (< ${MIN_APPS}); keeping the previous catalog.`);
    process.exit(1);
  }

  const old = new Map(recorded.map((a) => [a.fullName.toLowerCase(), a]));
  const names = new Set(found.map((a) => a.fullName.toLowerCase()));
  const rest = recorded.filter((a) => !names.has(a.fullName.toLowerCase()));
  console.log(`refreshing ${rest.length} recorded apps that the search did not find…`);
  const kept = await refreshApps(rest, names);
  const list = [...found.map((a) => mergeApp(old.get(a.fullName.toLowerCase()), a)), ...kept.apps].sort((a, b) => b.stars - a.stars);
  console.log(`new: ${found.filter((a) => !old.has(a.fullName.toLowerCase())).length}, kept: ${kept.apps.length}, renamed duplicates dropped: ${rest.length - kept.apps.length}`);
  const count = (id: PlatformId) => list.filter((a) => a.downloads?.[id]).length;
  console.log(`with icon: ${list.filter((a) => a.icon).length}/${list.length}`);
  console.log("apps per platform:", Object.fromEntries(PLATFORM_ORDER.map((id) => [id, count(id)])));

  mkdirSync("data", { recursive: true });
  writeFileSync(PATH, JSON.stringify({ generatedAt: new Date().toISOString(), apps: list }));
  console.log(`✓ wrote data/catalog.json: ${list.length} apps in ${Math.round((Date.now() - t0) / 1000)}s`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
