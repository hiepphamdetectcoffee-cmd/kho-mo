import type { App } from "./github";
import { reposBatch } from "./graphql";
import { pickAsset, type PlatformId } from "./platforms";

/** Shared by the scripts that keep data/catalog.json up to date without losing apps that were imported into it. */

const GROUP = 100;
const id = (name: string) => name.toLowerCase();

/** The skill imports add topics GitHub does not have; pages filter by them. */
function topicsOf(old: App, fresh: App): string[] {
  const skill = old.topics.some((t) => t.startsWith("skill-"));
  const ours = old.topics.filter((t) => t.startsWith("skill-") || (skill && (t === "claude-code" || t === "ai-agents")));
  return [...new Set([...fresh.topics, ...ours])];
}

/** A newly built entry, with what only the recorded one has. */
export function mergeApp(old: App | undefined, fresh: App): App {
  if (!old) return fresh;
  return { ...old, ...fresh, description: fresh.description || old.description, icon: fresh.icon ?? old.icon, topics: topicsOf(old, fresh) };
}

/**
 * Current numbers and download files for recorded apps. An app GitHub does not answer for stays as it is; one that
 * was renamed to an app in `taken` is dropped, because it is listed there already.
 */
export async function refreshApps(apps: App[], taken = new Set<string>()): Promise<{ apps: App[]; read: number; changed: number }> {
  const out: App[] = [];
  let read = 0, changed = 0;
  // one request at a time: GitHub answers 403 to several at once
  for (let i = 0; i < apps.length; i += GROUP) {
    const group = apps.slice(i, i + GROUP);
    const names = group.map((a) => a.fullName);
    let got = await reposBatch(names);
    for (let retry = 1; retry <= 3 && got.size < names.length * 0.8; retry++) {
      await new Promise((ok) => setTimeout(ok, 60_000));
      got = await reposBatch(names); // answers already received come from the cache
    }
    read += got.size;
    console.log(`  ${read}/${apps.length}`);
    for (const a of group) {
      const fresh = got.get(id(a.fullName))?.app;
      if (fresh && id(fresh.fullName) !== id(a.fullName) && taken.has(id(fresh.fullName))) continue;
      // no answer, or a newest release without installers: keep what is recorded, minus files for the wrong platform
      const files = fresh?.downloads ?? Object.fromEntries(Object.entries(a.downloads ?? {}).filter(([p, d]) => d.file && pickAsset([d], p as PlatformId)));
      const web = a.downloads?.web;
      const downloads = Object.keys(files).length || !web ? files : { web };
      const next: App = { ...a, ...(fresh && { stars: fresh.stars, forks: fresh.forks, pushedAt: fresh.pushedAt }), version: fresh?.downloads ? fresh.version : a.version, downloads };
      if (JSON.stringify(next) !== JSON.stringify(a)) changed++;
      out.push(next);
    }
  }
  return { apps: out, read, changed };
}
