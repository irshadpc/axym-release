#!/usr/bin/env node
/**
 * AXYM RELEASE MANIFEST GENERATOR
 * --------------------------------
 * Generates `site/data/releases.json` (Contract A) from real published GitHub
 * releases in `irshadpc/axym-release`.
 *
 * Sources, in order:
 *   1. `gh release view` (authenticated, live) — versions, dates, asset names,
 *      download URLs and SHA-256 digests are read from the real releases.
 *   2. A checked-in, verified baseline (real values captured 2026-11-24) when
 *      `gh` is unavailable, unauthenticated or offline.
 *
 * The fallback NEVER invents a checksum. A platform with no published asset is
 * emitted with status "pending" and no url/sha256; the site renders a
 * "Pending release build" badge for it.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(HERE, '../site/data/releases.json');

const REPO = 'irshadpc/axym-release';
const REPO_URL = `https://github.com/${REPO}`;
const DOWNLOADS = `${REPO_URL}/releases/download`;
const TUI_TAG = 'tui-v0.28.0';
const TUI_VERSION = '0.28.0';
const DESKTOP_TAG = 'desktop-v12.18.0';

// Verified release history (tags, names and dates read from GitHub).
// Notes are limited to statements supported by the release body or README.
const RELEASE_HISTORY = [
  {
    "tag": "tui-v0.28.0",
    "product": "TUI",
    "version": "0.28.0",
    "date": "2026-12-23",
    "name": "Axym TUI 0.28.0",
    "note": "Stage 1 zero-leakage boundary (fenced untrusted ingress, Seatbelt parity guard, kernel-probed confinement) and Stage 2 transactional engineering (opt-in per-turn git_worktree isolation, grant-ledger approval bit, evidence-store stability lock) plus deterministic provider ranks and the certification hardening (lane watchdogs, merge-gate guard, dependency sweeps).",
  },
  {
    "tag": "tui-v0.27.0",
    "product": "TUI",
    "version": "0.27.0",
    "date": "2026-12-09",
    "name": "Axym TUI 0.27.0",
    "note": "/wrap N word-limit line jump with off clamp; provider immunity with capability-verified routing and automatic failover; OSC 7501/7577 reporters, mux escape closed inside zero-trust confinement and self-describing axym schema; opt-in local embeddings (default builds ship zero ML artifacts); Stage 1 egress redactor and prompt fencing."
  },
  {
    "tag": "tui-v0.26.0",
    "product": "TUI",
    "version": "0.26.0",
    "date": "2026-12-06",
    "name": "Axym TUI 0.26.0",
    "note": "First accepted governed RSI cycle (pass@1 0->1, McNemar p=0.03125, Lyapunov +1.84, signed receipt); axym rsi setup for user-preferred configuration; provider choice across agy/codex/opencode; RSI gate-failure diagnostics."
  },
  {
    tag: 'tui-v0.25.0', product: 'TUI', version: '0.25.0', date: '2026-11-30', name: 'Axym TUI 0.25.0',
    note: 'Stratified 30-task offline benchmark with pass^k, exact McNemar and trajectory grading; decoupled EIEF with Brier/ECE/Wilson; read-only axym eval summary and a five-scenario PTY interruption simulator.',
  },
  {
    tag: 'tui-v0.24.0', product: 'TUI', version: '0.24.0', date: '2026-11-26', name: 'Axym TUI 0.24.0',
    note: 'Parallel isolated runs with real mux pane adapters, the /ship governed pipeline, declarative Flow OS, a zero-trust MCP firewall and calm, anti-hang terminal resilience.',
  },
  {
    tag: 'tui-v0.23.0', product: 'TUI', version: '0.23.0', date: '2026-11-05', name: 'Axym TUI 0.23.0',
    note: 'Terminal capability probing, a fullscreen inline-image viewer, and mouse/focus handling that restores terminal state on exit.',
  },
  {
    tag: 'desktop-v12.18.0', product: 'Desktop', version: '12.18.0', date: '2026-12-23', name: 'Axym Desktop 12.18.0',
    note: 'Runtime correctness fixes, fresh-context review, multi-provider orchestration, the remote tunnel and the plugin system. macOS build this cycle.',
  },
  {
    tag: 'tui-v0.22.0', product: 'TUI', version: '0.22.0', date: '2026-11-04', name: 'Axym TUI 0.22.0',
    note: 'Standalone TUI binaries for macOS, Linux x86_64 and Windows x86_64.',
  },
  {
    tag: 'tui-v0.21.1', product: 'TUI', version: '0.21.1', date: '2026-10-30', name: 'Axym TUI 0.21.1',
    note: 'Patch release with standalone TUI binaries for macOS, Linux x86_64 and Windows x86_64.',
  },
  {
    tag: 'tui-v0.21.0', product: 'TUI', version: '0.21.0', date: '2026-10-27', name: 'Axym TUI 0.21.0',
    note: 'Standalone TUI binaries for macOS, Linux x86_64 and Windows x86_64.',
  },
  {
    tag: 'desktop-v12.16.0', product: 'Desktop', version: '12.16.0', date: '2026-10-26', name: 'Axym Desktop 12.16.0',
    note: 'Desktop packages for macOS, Linux and Windows. This remains the newest cross-platform desktop build.',
  },
];


// ---------------------------------------------------------------------------
// Verified baseline — real release metadata (captured from GitHub 2026-11-24)
// ---------------------------------------------------------------------------
const BASELINE_RELEASES = {
  'tui-v0.28.0': {
    tagName: 'tui-v0.28.0',
    publishedAt: '2026-12-23T05:20:55Z',
    assets: [
      { name: 'axym-0.28.0-linux-x86_64.tar.gz', digest: 'sha256:bf2880e8f81c0e2950048a088427dec3e8980a4644c6d4ba543e2887d115747f', size: 37754331 },
      { name: 'axym-0.28.0-macos.tar.gz', digest: 'sha256:844e9e2615f9ba15125d711d08d2929810836c29521cb8d1f772aa34492c048c', size: 56073022 },
      { name: 'axym-0.28.0-windows-x86_64.zip', digest: 'sha256:b8a4802182f9b7ee518233f3ad30358c0fa2f408ecd729dabf04716d979500d2', size: 40918786 },
      { name: 'axym-tui-0.28.0-linux-x86_64.tar.gz', digest: 'sha256:8d7f9381955186dbf13af799c0ab97c8faa64b010400c436188d4aa1674577f0', size: 37754338 },
      { name: 'axym-tui-0.28.0-macos.tar.gz', digest: 'sha256:b7137cfc1a4b349edc72c0ac5ef235ab1f1dabb87d947b4a311e339f593cfece', size: 56073060 },
      { name: 'axym-tui-0.28.0-windows-x86_64.zip', digest: 'sha256:17f61bd6c95233695543e5563df3d86f05d7470bd677c00803c3f4669ede517f', size: 40918794 },
      { name: 'release-manifest.json', digest: 'sha256:3e7f5f4bb87ecb8b650a5263122e309c7555b7fb0fc6908c94f4ffb04ec019c5', size: 1191 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:258173c2899d5c08098d5356baec35809f8d38f9edf8e0fffe967f18a7e0734a', size: 584 },
    ],
  },
  'tui-v0.27.0': {
    tagName: 'tui-v0.27.0',
    publishedAt: '2026-12-09T20:03:12Z',
    assets: [
      { name: 'axym-0.27.0-linux-x86_64.tar.gz', digest: 'sha256:5752afa10de5e47c61cefbe99247e2abae1d22576475891dab440b60570d1c87', size: 37721417 },
      { name: 'axym-0.27.0-macos.tar.gz', digest: 'sha256:03f23a1c8408e8eafd17a73795cf532f3cd9a76c192f283b17855430ede72005', size: 56005456 },
      { name: 'axym-0.27.0-windows-x86_64.zip', digest: 'sha256:9db10e236ebaf8b2b7a868a91c714765185cf957537936f51fe656241535089b', size: 40884916 },
      { name: 'axym-tui-0.27.0-linux-x86_64.tar.gz', digest: 'sha256:ad93d0524e1ec5b2e9201e2d26c9df32d9c30ab26dc77df84336392f66ddd6b2', size: 37721448 },
      { name: 'axym-tui-0.27.0-macos.tar.gz', digest: 'sha256:69ea8f72f5848ad3c7b5a2db15311e99d767b41256dd45f25745fcfb56dd2440', size: 56005490 },
      { name: 'axym-tui-0.27.0-windows-x86_64.zip', digest: 'sha256:630bd407451a34ad89862bb69ef150c6cc1d69d96ca32fcc9dcb41d5390ee973', size: 40884924 },
      { name: 'release-manifest.json', digest: 'sha256:9610c54029d23b452da59297dc6e6fde163c64e5ae98e0c6687650a4587b4a55', size: 1191 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:994a721d0b9db1df37c713d8349c1f3125ea70ac154936a151d8e2592c467dc7', size: 584 },
    ],
  },
  'tui-v0.26.0': {
  "tagName": "tui-v0.26.0",
  "publishedAt": "2026-12-06T07:18:20Z",
  "assets": [
    {
      "name": "axym-0.26.0-linux-x86_64.tar.gz",
      "digest": "sha256:aea71f4117a37e0319a559ea98b6d86642e86ed83093f1f35628017ef38f1946",
      "size": 37696894
    },
    {
      "name": "axym-0.26.0-macos.tar.gz",
      "digest": "sha256:1e5dd345581df1d8ca78a56c2d5ba411c3ea251346db35445f2f4db4f34e00c0",
      "size": 55955310
    },
    {
      "name": "axym-0.26.0-windows-x86_64.zip",
      "digest": "sha256:f3aec6bb5c207c091372136b914c7538e15863d17f47d0a4bc0f45cc4ebc5181",
      "size": 40861117
    },
    {
      "name": "axym-tui-0.26.0-linux-x86_64.tar.gz",
      "digest": "sha256:3dc6e903311de8ddd7980da22454f7dbef68955008be8b5bc021a1017c2ce9eb",
      "size": 37696905
    },
    {
      "name": "axym-tui-0.26.0-macos.tar.gz",
      "digest": "sha256:ff8484a577bfdb17a8d74f4d33f1553276d55dddf4d903e720f7494c032749ee",
      "size": 55955362
    },
    {
      "name": "axym-tui-0.26.0-windows-x86_64.zip",
      "digest": "sha256:ad49de2f9b0cbf467d9faf4d978be02a3f116009667fd1e2e262ba0e2c0d3a58",
      "size": 40861125
    },
    {
      "name": "release-manifest.json",
      "digest": "sha256:815ec0a200c00d4fe22f25b159acf9f3966e980d317c244b77e0448a475d47a3",
      "size": 1191
    },
    {
      "name": "SHA256SUMS.txt",
      "digest": "sha256:f90a58ef3704dd5424b4130eafc9bf376d8581c9565a8f4c85cff9a0a7570de9",
      "size": 584
    }
  ]
},
  'tui-v0.25.0': {
    tagName: 'tui-v0.25.0',
    publishedAt: '2026-11-30T00:28:20Z',
    assets: [
      { name: 'axym-0.25.0-macos.tar.gz', digest: 'sha256:dbb41e5e20f95253cb78d568e2b2afed20bc323a64f09674f35f7ab013cc9c6a', size: 56082296 },
      { name: 'axym-0.25.0-linux-x86_64.tar.gz', digest: 'sha256:97266d9683e8ed5923cfdc0141026f53848c18ce79ab53d94c0a45824adc14c5', size: 37578863 },
      { name: 'axym-0.25.0-windows-x86_64.zip', digest: 'sha256:445002ba15774bdff430065f604d0344935d73e449456388aa27bce0a5281df3', size: 40743232 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:c8bbb4ceb2650665b269ac5f80d0a91b792c8d9c993f6b08217683f9ddd8894b', size: 584 },
    ],
  },
  'tui-v0.24.0': {
    tagName: 'tui-v0.24.0',
    publishedAt: '2026-11-26T07:23:22Z',
    assets: [
      { name: 'axym-0.24.0-macos.tar.gz', digest: 'sha256:758fd736a22f1be4dca475ed537591f7287213d33818f07c5af36b531e031fe3', size: 56004271 },
      { name: 'axym-0.24.0-linux-x86_64.tar.gz', digest: 'sha256:73d2abf8aa8b9469f1e7dc60e381c3424ca1d8ce1d401581a353bc1c23484d0b', size: 37541835 },
      { name: 'axym-0.24.0-windows-x86_64.zip', digest: 'sha256:91d91687bfd163facbdf6f181ff8569fad149e73e9f6b791164a6c49089f3bd1', size: 40705984 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:1490b510b514f483a34ad771baac4b45b296dfb3d0d8f32818d9d9775838f49d', size: 584 },
    ],
  },
  'tui-v0.23.0': {
    tagName: 'tui-v0.23.0',
    publishedAt: '2026-11-05T18:10:00Z',
    assets: [
      { name: 'axym-0.23.0-macos.tar.gz', digest: 'sha256:6f4f24af2bbd0591fedccc6cb26a5b9297bc0626c1cd2a37fe3727f86b1dd2a9', size: 55363441 },
      { name: 'axym-0.23.0-linux-x86_64.tar.gz', digest: 'sha256:a4b7df9d21fd48671d3d554cbe1aae6a6434d7d7a6508ff162c23e286ca06758', size: 37233856 },
      { name: 'axym-0.23.0-windows-x86_64.zip', digest: 'sha256:be97174e03f0752d0057ba6bf8b859a5975bd442e1df8a3b520a3501af33c6f9', size: 40398732 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:ffba6684656a56e5182c7c7e7a871fdb9bdbbfdfa380c0a0fdfda467c9b28120', size: 584 },
    ],
  },
  'desktop-v12.18.0': {
    tagName: 'desktop-v12.18.0',
    publishedAt: '2026-12-23T14:14:11Z',
    assets: [
      { name: 'axym-12.18.0-linux-x86_64.tar.gz', digest: 'sha256:0bc6de9e0aeac03f9d1ec01b2fec03f1efd5a0452daed69a0fa214c18b3317c6', size: 19735647 },
      { name: 'axym-12.18.0-windows-x86_64.zip', digest: 'sha256:d1575a07de7ee3c898fa24c4fd53ae008a935b2565c9d06209ae3f7a14b21d72', size: 18350661 },
      { name: 'Axym_12.18.0_universal.dmg', digest: 'sha256:283eb805e3a931e3e4be5741539c6400f0c7617bf489716a97607edd2b7012b6', size: 37027638 },
      { name: 'install-macos.sh', digest: 'sha256:10fdae551d7326ca726461b2701e824c1c76140de7fff7ef8d4a16358066cdb3', size: 3940 },
      { name: 'SHA256SUMS.txt', digest: 'sha256:b6b29dc436e21b5d5a9b9a7c6b639a97faa13ad0a786df345a62aa992ac79545', size: 592 },
    ],
  },
  'desktop-v12.17.0': {
    tagName: 'desktop-v12.17.0',
    publishedAt: '2026-11-04T07:45:45Z',
    assets: [
      { name: 'Axym_12.17.0_universal.dmg', digest: 'sha256:8d6e1fac34700d30202198911b396350709c9b59e2b0b2d2d1d0423d8d418ec9', size: 34853631 },
      { name: 'Axym.app.tar.gz', digest: 'sha256:345f265b530ffece02c28e39f01de5273948dbecdefb9f8384d7b7596b266840', size: 35714203 },
      { name: 'latest.json', digest: 'sha256:dce8cfe082adb15f9d692d499f5011e54fe92405ef6b876e5bb7b6665e03b2cb', size: 1226 },
    ],
  },
  'desktop-v12.16.0': {
    tagName: 'desktop-v12.16.0',
    publishedAt: '2026-10-26T04:33:01Z',
    assets: [
      { name: 'axym-12.16.0-linux-x86_64.tar.gz', digest: 'sha256:7a3928be77162f2bf401f0c49c95cab2735d57bd0074acc9f0a37f79a862118f', size: 17542699 },
      { name: 'axym-12.16.0-windows-x86_64.zip', digest: 'sha256:cc3eabdf4a6798997c2d1283df913d044ed41f174947d95f4daa9a59940196e0', size: 16546668 },
    ],
  },
};

// The platform matrix the site renders. `file` is matched against real assets.
const ARTIFACT_MATRIX = [
  { product: 'tui', platform: 'macos', version: '0.28.0', tag: 'tui-v0.28.0', file: 'axym-0.28.0-macos.tar.gz', label: 'macOS (Apple Silicon + Intel)' },
  { product: 'tui', platform: 'linux', version: '0.28.0', tag: 'tui-v0.28.0', file: 'axym-0.28.0-linux-x86_64.tar.gz', label: 'Linux x86_64' },
  { product: 'tui', platform: 'windows', version: '0.28.0', tag: 'tui-v0.28.0', file: 'axym-0.28.0-windows-x86_64.zip', label: 'Windows x86_64' },
  { product: 'desktop', platform: 'macos', version: '12.18.0', tag: 'desktop-v12.18.0', file: 'Axym_12.18.0_universal.dmg', label: 'macOS (universal .dmg)' },
  { product: 'desktop', platform: 'linux', version: '12.18.0', tag: 'desktop-v12.18.0', file: 'axym-12.18.0-linux-x86_64.tar.gz', label: 'Linux x86_64 (latest cross-OS build)' },
  { product: 'desktop', platform: 'windows', version: '12.18.0', tag: 'desktop-v12.18.0', file: 'axym-12.18.0-windows-x86_64.zip', label: 'Windows x86_64 (latest cross-OS build)' },
];

function fetchRelease(tag) {
  try {
    const raw = execFileSync(
      'gh',
      ['release', 'view', tag, '--repo', REPO, '--json', 'tagName,publishedAt,assets'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 20000 },
    );
    const release = JSON.parse(raw);
    if (!release.tagName || !Array.isArray(release.assets)) throw new Error('unexpected release payload');
    return {
      tagName: release.tagName,
      publishedAt: release.publishedAt,
      assets: release.assets.map((a) => ({ name: a.name, digest: a.digest || '', size: a.size })),
    };
  } catch (err) {
    const reason = (err?.stderr?.toString?.() || err?.message || 'unknown').split('\n')[0].trim();
    process.stderr.write(`  ! live lookup for ${tag} unavailable (${reason}); using verified baseline\n`);
    return null;
  }
}

function buildArtifact(row, release) {
  const asset = release?.assets?.find((a) => a.name === row.file);
  const artifact = {
    product: row.product,
    platform: row.platform,
    version: row.version,
    label: row.label,
    file: row.file,
    status: asset ? 'active' : 'pending',
  };
  if (asset) {
    artifact.url = `${DOWNLOADS}/${row.tag}/${encodeURIComponent(row.file)}`;
    artifact.sha256 = String(asset.digest || '').replace(/^sha256:/, '').toLowerCase();
    artifact.sizeBytes = asset.size;
  }
  return artifact;
}

function main() {
  process.stdout.write(`Syncing release manifest for ${REPO} ...\n`);

  const live = {};
  for (const tag of Object.keys(BASELINE_RELEASES)) live[tag] = fetchRelease(tag);

  const tagOf = (key) => live[key] || BASELINE_RELEASES[key];
  const tui = tagOf(TUI_TAG);
  const desktop = tagOf('desktop-v12.18.0');
  const desktopCross = tagOf('desktop-v12.16.0'); // legacy cross builds, kept for history
  const tuiBase = `${DOWNLOADS}/${TUI_TAG}`;

  const manifest = {
    generatedAt: '',
    repo: REPO,
    tui: {
      version: `v${TUI_VERSION}`,
      releaseDate: tui.publishedAt.slice(0, 10),
      status: 'active',
      install: {
        macos_arm: `curl -fLO ${tuiBase}/axym-${TUI_VERSION}-macos.tar.gz\ntar -xzf axym-${TUI_VERSION}-macos.tar.gz\n./axym-macos-arm64 --install`,
        macos_intel: `curl -fLO ${tuiBase}/axym-${TUI_VERSION}-macos.tar.gz\ntar -xzf axym-${TUI_VERSION}-macos.tar.gz\n./axym-macos-x64 --install`,
        linux: `curl -fLO ${tuiBase}/axym-${TUI_VERSION}-linux-x86_64.tar.gz\ntar -xzf axym-${TUI_VERSION}-linux-x86_64.tar.gz\n./axym-linux-x86_64 --install`,
        windows: `Invoke-WebRequest -Uri ${tuiBase}/axym-${TUI_VERSION}-windows-x86_64.zip -OutFile axym-${TUI_VERSION}-windows-x86_64.zip\nExpand-Archive axym-${TUI_VERSION}-windows-x86_64.zip -DestinationPath .\n.\\axym-windows-x86_64.exe --install`,
      },
    },
    desktop: {
      version: 'v12.18.0',
      crossOsVersion: 'v12.18.0',
      releaseDate: desktop.publishedAt.slice(0, 10),
      supportedRange: '12.13.x-12.18.x',
      eolRange: '12.12.x and earlier',
      install: {
        macos: `curl -fsSL ${DOWNLOADS}/${DESKTOP_TAG}/install-macos.sh | bash`,
      },
    },
    artifacts: ARTIFACT_MATRIX.map((row) => {
      const release = row.product === 'tui' ? tui : desktop;
      return buildArtifact(row, release);
    }),
    history: RELEASE_HISTORY,
  };

  // Reproducible output: if nothing except the timestamp changed, keep the
  // previous generatedAt so re-running the gate does not dirty the worktree.
  manifest.generatedAt = new Date().toISOString();
  try {
    const previous = JSON.parse(readFileSync(OUTPUT, 'utf8'));
    const stripTime = (obj) => { const copy = { ...obj }; delete copy.generatedAt; return JSON.stringify(copy); };
    if (stripTime(previous) === stripTime(manifest)) manifest.generatedAt = previous.generatedAt;
  } catch (err) {
    /* no previous manifest (or unreadable) — use the current timestamp */
  }

  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  process.stdout.write(`Wrote ${OUTPUT} (${manifest.artifacts.length} artifacts, ${manifest.artifacts.filter((a) => a.status === 'active').length} with verified SHA-256)\n`);
}

main();
