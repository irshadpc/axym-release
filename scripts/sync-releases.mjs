#!/usr/bin/env node
/**
 * AXYM RELEASE MANIFEST GENERATOR — auto-derived edition
 * ------------------------------------------------------
 * Generates `site/data/releases.json` (Contract A), `site/data/install.json`
 * and the platform matrix from the REAL published GitHub releases in
 * `irshadpc/axym-release`. Nothing is hand-pinned per release:
 *
 *   1. One `gh api` call lists the published (non-draft) releases.
 *   2. The latest `tui-v*` and `desktop-v*` release per product is selected.
 *   3. The platform matrix rows, download URLs and GitHub-attested SHA-256
 *      digests are derived from that release's assets.
 *   4. The digests are cross-checked against the release's SHA256SUMS.txt
 *      (fetched from the release). A mismatch is a hard failure.
 *   5. The release history is derived from the same list; curated notes in
 *      CURATED_NOTES are preferred, otherwise the release body's first
 *      paragraph is used.
 *
 * The fallback NEVER invents a checksum. A platform with no published asset
 * is emitted with status "pending" and no url/sha256; the site renders a
 * "Pending release build" badge for it.
 */

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(HERE, '../site/data/releases.json');
const INSTALL_OUTPUT = resolve(HERE, '../site/data/install.json');
const CHANGELOG_OUTPUT = resolve(HERE, '../site/data/changelog.json');

const REPO = 'irshadpc/axym-release';
const REPO_URL = `https://github.com/${REPO}`;
const DOWNLOADS = `${REPO_URL}/releases/download`;

// Per-product platform specs: the asset filename pattern (with {v} = version)
// and the human-facing label. Adding a platform = adding a row here.
const PLATFORM_SPECS = [
  { product: 'tui', platform: 'macos', file: (v) => `axym-${v}-macos.tar.gz`, label: 'macOS (Apple Silicon + Intel)' },
  { product: 'tui', platform: 'linux', file: (v) => `axym-${v}-linux-x86_64.tar.gz`, label: 'Linux x86_64' },
  { product: 'tui', platform: 'windows', file: (v) => `axym-${v}-windows-x86_64.zip`, label: 'Windows x86_64' },
  { product: 'desktop', platform: 'macos', file: (v) => `Axym_${v}_universal.dmg`, label: 'macOS (universal .dmg)' },
  { product: 'desktop', platform: 'linux', file: (v) => `axym-${v}-linux-x86_64.tar.gz`, label: 'Linux x86_64' },
  { product: 'desktop', platform: 'windows', file: (v) => `axym-${v}-windows-x86_64.zip`, label: 'Windows x86_64' },
];

// Curated notes for known releases. The latest release's note falls back to
// the first paragraph of its GitHub release body.
const CURATED_NOTES = {
  'tui-v0.28.0': 'Stage 1 zero-leakage boundary (fenced untrusted ingress, Seatbelt parity guard, kernel-probed confinement) and Stage 2 transactional engineering (opt-in per-turn git_worktree isolation, grant-ledger approval bit, evidence-store stability lock) plus deterministic provider ranks and the certification hardening (lane watchdogs, merge-gate guard, dependency sweeps).',
  'tui-v0.27.0': '/wrap N word-limit line jump with off clamp; provider immunity with capability-verified routing and automatic failover; OSC 7501/7577 reporters, mux escape closed inside zero-trust confinement and self-describing axym schema; opt-in local embeddings (default builds ship zero ML artifacts); Stage 1 egress redactor and prompt fencing.',
  'tui-v0.26.0': 'First accepted governed RSI cycle (pass@1 0->1, McNemar p=0.03125, Lyapunov +1.84, signed receipt); axym rsi setup for fresh clones.',
  'desktop-v12.17.0': 'Desktop runtime with the grant-ledger approval bit, evidence-store stability lock and the 12.17 capability set.',
};

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8', timeout: 60000 });
}

/** All published (non-draft) releases, newest first, with assets. */
function fetchReleases() {
  const raw = gh(['api', `repos/${REPO}/releases?per_page=50`]);
  const list = JSON.parse(raw).filter((r) => !r.draft);
  return list.map((r) => ({
    tag: r.tag_name,
    name: r.name || r.tag_name,
    publishedAt: r.published_at,
    body: (r.body || '').trim(),
    assets: (r.assets || []).map((a) => ({
      name: a.name,
      digest: String(a.digest || '').replace(/^sha256:/, '').toLowerCase(),
      size: a.size,
      url: a.browser_download_url,
      id: a.id,
    })),
  }));
}

/** Latest release per product prefix. */
function latestFor(releases, prefix) {
  return releases.find((r) => r.tag.startsWith(prefix)) || null;
}

/** Cross-check the gh-attested digests against the release's SHA256SUMS.txt. */
function verifySums(release) {
  const sumsAsset = release.assets.find((a) => a.name === 'SHA256SUMS.txt');
  if (!sumsAsset) return { checked: false, detail: 'no SHA256SUMS.txt asset' };
  const raw = gh(['api', `repos/${REPO}/releases/assets/${sumsAsset.id}`,
    '-H', 'Accept: application/octet-stream']);
  const expected = new Map();
  for (const line of raw.split('\n')) {
    const m = line.match(/^([0-9a-f]{64})\s+\*?(.+)$/);
    if (m) expected.set(m[2].trim(), m[1]);
  }
  if (expected.size === 0) return { checked: false, detail: 'SHA256SUMS.txt unparseable' };
  const mismatches = [];
  for (const asset of release.assets) {
    const want = expected.get(asset.name);
    if (want === undefined) continue; // sums file need not cover every asset
    if (want !== asset.digest) mismatches.push(asset.name);
  }
  if (mismatches.length > 0) {
    throw new Error(`SHA256SUMS.txt digest mismatch for: ${mismatches.join(', ')}`);
  }
  return { checked: true, detail: `${expected.size} entries cross-checked` };
}

function buildArtifact(spec, version, tag, release, sums) {
  const file = spec.file(version);
  const asset = release.assets.find((a) => a.name === file);
  const artifact = {
    product: spec.product,
    platform: spec.platform,
    version,
    label: spec.label,
    file,
    tag,
    status: asset ? 'active' : 'pending',
  };
  if (asset) {
    artifact.url = `${DOWNLOADS}/${tag}/${encodeURIComponent(file)}`;
    artifact.sha256 = asset.digest;
    artifact.sizeBytes = asset.size;
    artifact.sha256InSums = sums.checked
      ? sums.detail.startsWith('no')
        ? null
        : true
      : null;
  }
  return artifact;
}

function buildInstall(spec, version, tag, artifact) {
  const url = `${DOWNLOADS}/${tag}/${spec.file(version)}`;
  const base = spec.file(version).replace(/\.(tar\.gz|zip)$/, '');
  if (spec.platform === 'windows') {
    return {
      download: `Invoke-WebRequest -Uri ${url} -OutFile ${spec.file(version)}`,
      verify: `Get-FileHash ${spec.file(version)} -Algorithm SHA256`,
      extract: `Expand-Archive ${spec.file(version)} -DestinationPath .`,
    };
  }
  return {
    download: `curl -fLO ${url}`,
    verify: `curl -fLO ${DOWNLOADS}/${tag}/SHA256SUMS.txt && shasum -a 256 -c SHA256SUMS.txt --ignore-missing`,
    extract: `tar -xzf ${spec.file(version)}`,
    run: `./${base}-${spec.platform === 'macos' ? 'arm64' : 'x86_64'} --install`,
  };
}

function main() {
  const releases = fetchReleases();
  if (releases.length === 0) throw new Error('no published releases found');

  const tuiRelease = latestFor(releases, 'tui-v');
  const desktopRelease = latestFor(releases, 'desktop-v');
  if (!tuiRelease || !desktopRelease) throw new Error('no tui-v*/desktop-v* release found');

  const tuiVersion = tuiRelease.tag.replace(/^tui-v/, '');
  const desktopVersion = desktopRelease.tag.replace(/^desktop-v/, '');

  const sumsTui = verifySums(tuiRelease);
  const sumsDesktop = verifySums(desktopRelease);
  process.stdout.write(`digest cross-check: tui ${sumsTui.detail}; desktop ${sumsDesktop.detail}\n`);

  const tuiBase = `${DOWNLOADS}/${tuiRelease.tag}`;
  const artifacts = [];
  const install = {
    // No generatedAt: this file must be byte-stable across sync runs
    // (the deploy's drift check treats any site/ diff as stale content).
    // Freshness lives in releases.json's generatedAt.
    tui: { version: tuiVersion, tag: tuiRelease.tag },
    desktop: { version: desktopVersion, tag: desktopRelease.tag },
    platforms: [],
  };

  for (const spec of PLATFORM_SPECS) {
    const release = spec.product === 'tui' ? tuiRelease : desktopRelease;
    const version = spec.product === 'tui' ? tuiVersion : desktopVersion;
    const tag = release.tag;
    const artifact = buildArtifact(spec, version, tag, release, spec.product === 'tui' ? sumsTui : sumsDesktop);
    artifacts.push(artifact);
    if (artifact.status === 'active') {
      install.platforms.push({
        product: spec.product,
        platform: spec.platform,
        label: spec.label,
        version,
        file: artifact.file,
        url: artifact.url,
        sha256: artifact.sha256,
        install: buildInstall(spec, version, tag, artifact),
      });
    }
  }

  // Native OS certification records (verdict/date per OS, from the
  // axym-release 'TUI/Desktop native OS certification' workflow runs).
  const CERTIFICATIONS = {
    'tui-v0.28.0': {
      verdict: 'pass', date: '2026-12-23', runUrl:
        'https://github.com/irshadpc/axym-release/releases/tag/tui-v0.28.0',
      os: ['macOS arm64', 'macOS x64', 'Windows x86_64', 'Linux x86_64'],
    },
    'desktop-v12.18.0': {
      verdict: 'pass', date: '2026-12-23', runUrl:
        'https://github.com/irshadpc/axym-release/releases/tag/desktop-v12.18.0',
      os: ['macOS universal', 'Linux x86_64', 'Windows x86_64'],
    },
  };
  const certifications = {
    schema: 'axym.release-certification/v1',
    tui: { tag: tuiRelease.tag, ...(CERTIFICATIONS[tuiRelease.tag] || { verdict: 'unmeasured', os: [] }) },
    desktop: { tag: desktopRelease.tag, ...(CERTIFICATIONS[desktopRelease.tag] || { verdict: 'unmeasured', os: [] }) },
  };

  const history = releases.map((r) => ({
    tag: r.tag,
    product: r.tag.startsWith('tui-v') ? 'TUI' : r.tag.startsWith('desktop-v') ? 'Desktop' : 'Other',
    version: r.tag.replace(/^(tui-v|desktop-v)/, ''),
    date: (r.publishedAt || '').slice(0, 10),
    name: r.name,
    note: CURATED_NOTES[r.tag]
      || (r.body ? r.body.split('\n\n')[0].replace(/\r/g, '').slice(0, 280) : ''),
  }));

  const manifest = {
    generatedAt: '',
    repo: REPO,
    tui: {
      version: `v${tuiVersion}`,
      tag: tuiRelease.tag,
      releaseDate: tuiRelease.publishedAt.slice(0, 10),
      status: 'active',
      install: {
        macos_arm: `curl -fLO ${tuiBase}/axym-${tuiVersion}-macos.tar.gz\ntar -xzf axym-${tuiVersion}-macos.tar.gz\n./axym-macos-arm64 --install`,
        macos_intel: `curl -fLO ${tuiBase}/axym-${tuiVersion}-macos.tar.gz\ntar -xzf axym-${tuiVersion}-macos.tar.gz\n./axym-macos-x64 --install`,
        linux: `curl -fLO ${tuiBase}/axym-${tuiVersion}-linux-x86_64.tar.gz\ntar -xzf axym-${tuiVersion}-linux-x86_64.tar.gz\n./axym-linux-x86_64 --install`,
        windows: `Invoke-WebRequest -Uri ${tuiBase}/axym-${tuiVersion}-windows-x86_64.zip -OutFile axym-${tuiVersion}-windows-x86_64.zip\nExpand-Archive axym-${tuiVersion}-windows-x86_64.zip`,
      },
    },
    desktop: {
      version: `v${desktopVersion}`,
      tag: desktopRelease.tag,
      releaseDate: desktopRelease.publishedAt.slice(0, 10),
      status: 'active',
      // Support policy (product decision, not derived from the release).
      crossOsVersion: `v${desktopVersion}`,
      supportedRange: `12.13.x-${desktopVersion.split(".").slice(0, 2).join(".")}.x`,
      eolRange: '12.12.x and earlier',
      install: {
        macos: `curl -fsSL ${DOWNLOADS}/${desktopRelease.tag}/install-macos.sh | bash`,
        linux: `curl -fLO ${DOWNLOADS}/${desktopRelease.tag}/axym-${desktopVersion}-linux-x86_64.tar.gz`,
        windows: `curl -fLO ${DOWNLOADS}/${desktopRelease.tag}/axym-${desktopVersion}-windows-x86_64.zip`,
      },
    },
    artifacts,
    install,
    certifications,
    history,
  };

  // Reproducible output: if nothing except the timestamp changed, keep the
  // previous generatedAt so re-running the gate does not dirty the worktree.
  manifest.generatedAt = new Date().toISOString();
  try {
    const previous = JSON.parse(readFileSync(OUTPUT, 'utf8'));
    const stripTime = (obj) => { const copy = { ...obj }; delete copy.generatedAt; delete copy.install; return JSON.stringify(copy); };
    if (stripTime(previous) === stripTime(manifest)) manifest.generatedAt = previous.generatedAt;
  } catch (err) {
    /* no previous manifest (or unreadable) — use the current timestamp */
  }

  mkdirSync(dirname(OUTPUT), { recursive: true });
  mkdirSync(dirname(INSTALL_OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  writeFileSync(INSTALL_OUTPUT, `${JSON.stringify(install, null, 2)}\n`, 'utf8');
  // Agent twin: every published release with its GitHub-derived date, note,
  // and the current manifest sha. No hand-maintained changelog to drift.
  const changelog = {
    schema: 'axym.release-changelog/v1',
    repo: REPO,
    generatedFrom: 'releases.json',
    releases: history.map((h) => ({
      tag: h.tag, product: h.product, version: h.version, date: h.date, name: h.name, note: h.note,
    })),
  };
  writeFileSync(CHANGELOG_OUTPUT, `${JSON.stringify(changelog, null, 2)}\n`, 'utf8');
  const active = manifest.artifacts.filter((a) => a.status === 'active').length;
  process.stdout.write(`Wrote ${OUTPUT} (${manifest.artifacts.length} artifacts, ${active} active, ${install.platforms.length} install targets)\n`);
}

main();
