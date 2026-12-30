export type PlatformId = "android" | "ios" | "windows" | "macos" | "linux" | "web";

export interface Platform {
  id: PlatformId;
  label: string;
  /** GitHub topics used to discover apps for this platform */
  topics: string[];
  minStars: number;
  /** release-asset matcher */
  asset: RegExp;
}

export const PLATFORMS: Record<PlatformId, Platform> = {
  android: { id: "android", label: "Android", topics: ["android-app", "android"], minStars: 300, asset: /\.apk$/i },
  ios: { id: "ios", label: "iOS", topics: ["ios-app", "ios"], minStars: 300, asset: /\.ipa$/i },
  windows: { id: "windows", label: "Windows", topics: ["windows-app", "windows"], minStars: 500, asset: /(\.exe|\.msi|\.msix|(windows|winui|winfile|(?<!dar)win(32|64)|(^|[^a-z])win(x?(32|64|86)|arm64)?(?![a-z])).*\.zip|[-.]exe\.zip)$/i },
  macos: { id: "macos", label: "macOS", topics: ["macos-app", "macos"], minStars: 500, asset: /(\.dmg|\.pkg|(mac|darwin|osx).*\.zip)$/i },
  linux: { id: "linux", label: "Linux", topics: ["linux-app", "linux"], minStars: 500, asset: /(\.appimage|\.deb|\.rpm|\.flatpak|\.snap|linux.*\.tar\.(gz|xz))$/i },
  web: { id: "web", label: "Web tự host", topics: ["self-hosted"], minStars: 1500, asset: /^$/ },
};

export const PLATFORM_ORDER: PlatformId[] = ["android", "ios", "windows", "macos", "linux", "web"];

export function isPlatform(s: string): s is PlatformId {
  return s in PLATFORMS;
}

export function platformsFromAssets(names: string[]): PlatformId[] {
  return PLATFORM_ORDER.filter((id) => id !== "web" && names.some((n) => PLATFORMS[id].asset.test(n)));
}

/** never the main download: checksums, sources, debug builds, symbols, builds for other Apple devices */
const JUNK = /(source|src|debug|symbols|dsym|sha\d*|checksum|\.sig|\.asc|\.sbom|\.blockmap|\.yml|\.txt|\.json|visionos|tvos|watchos)/i;
/** side programs that ship next to the app itself */
const EXTRA = /(^|[^a-z])(runtime|server|cli|helper|runner|remote|sdk|driver|portable|sandbox|bwrap)(?![a-z])/i;

type Arch = "any" | "x64" | "arm64" | "arm32" | "x86" | "other";

function archOf(name: string): Arch {
  if (/universal|all-arch/i.test(name)) return "any";
  if (/x86[-_]?64|x64|amd64|win64|intel/i.test(name)) return "x64";
  if (/arm64|aarch64|armv8|apple[-_]?silicon/i.test(name)) return "arm64";
  if (/armv?\d|arm32|armeabi|armhf/i.test(name)) return "arm32";
  if (/riscv|ppc64|s390|loong|mips/i.test(name)) return "other";
  if (/x86|i[36]86|ia32|win32|32-?bit/i.test(name)) return "x86";
  return "any";
}

/** Processor types from most to least likely to run on a visitor's device; same number = equally good. */
const ARCH_RANK: Partial<Record<PlatformId, Record<Arch, number>>> = {
  android: { any: 0, arm64: 1, arm32: 2, x64: 3, x86: 4, other: 5 },
  windows: { any: 0, x64: 0, x86: 1, arm64: 2, arm32: 3, other: 4 },
  macos: { any: 0, arm64: 0, x64: 2, x86: 3, arm32: 4, other: 5 },
  linux: { any: 0, x64: 0, arm64: 1, x86: 2, arm32: 3, other: 4 },
};

/** File types from easiest to hardest to install. */
const TYPES: Partial<Record<PlatformId, RegExp[]>> = {
  windows: [/\.(exe|msi|msix)$/i],
  macos: [/\.dmg$/i, /\.pkg$/i],
  linux: [/\.appimage$/i, /\.deb$/i, /\.flatpak$/i, /\.rpm$/i, /\.snap$/i],
};

/**
 * The file most visitors on a platform should get: the app itself, for the usual processor, as an installer.
 * Files that tie keep the shortest name (variants add words to it).
 */
export function pickAsset<T extends { name: string }>(assets: T[], id: PlatformId): T | undefined {
  const types = TYPES[id] ?? [];
  const score = ({ name }: T) => {
    const type = types.findIndex((re) => re.test(name));
    return [EXTRA.test(name) ? 1 : 0, ARCH_RANK[id]?.[archOf(name)] ?? 0, type < 0 ? types.length : type, /setup|install/i.test(name) ? 0 : 1, name.length];
  };
  return assets
    .filter((a) => PLATFORMS[id].asset.test(a.name) && !JUNK.test(a.name))
    .map((a) => ({ a, s: score(a) }))
    .sort((x, y) => { const i = x.s.findIndex((v, k) => v !== y.s[k]); return i < 0 ? 0 : x.s[i] - y.s[i]; })[0]?.a;
}
