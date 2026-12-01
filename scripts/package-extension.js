#!/usr/bin/env node
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const FILES = [
  'shared.js',
  'page.js',
  'content.js',
  'content.css',
  'popup/popup.html',
  'popup/popup.css',
  'popup/settings.js',
  'popup/popup.js',
  'icons/icon-16.png',
  'icons/icon-32.png',
  'icons/icon-48.png',
  'icons/icon-128.png',
  'LICENSE',
];

const readManifest = () => JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

const chromeManifest = () => {
  const manifest = readManifest();
  delete manifest.browser_specific_settings;
  return manifest;
};

const firefoxManifest = () => readManifest();

if (require.main === module) {
  const firefox = process.argv.includes('--firefox');
  const manifest = firefox ? firefoxManifest() : chromeManifest();
  const label = firefox ? 'Firefox' : 'Chrome';
  const out = path.join(ROOT, 'dist', `pool-filter-${firefox ? 'firefox-' : ''}v${manifest.version}.zip`);
  const missing = FILES.filter((f) => !fs.existsSync(path.join(ROOT, f)));
  if (missing.length) {
    console.error(`Missing files: ${missing.join(', ')}`);
    process.exit(1);
  }
  if (!process.argv.includes('--write')) {
    console.log(`Dry run: would write ${path.relative(ROOT, out)} with manifest.json (${label} copy) and:`);
    for (const f of FILES) console.log(`  ${f}`);
    console.log('Add --write to build it.');
    process.exit(0);
  }
  const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'pool-filter-pkg-'));
  fs.writeFileSync(path.join(stage, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  for (const f of FILES) {
    fs.mkdirSync(path.join(stage, path.dirname(f)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, f), path.join(stage, f));
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (fs.existsSync(out)) fs.unlinkSync(out);
  execFileSync('zip', ['-X', '-q', '-r', out, 'manifest.json', ...FILES], { cwd: stage });
  console.log(`Wrote ${path.relative(ROOT, out)} (${label}, ${fs.statSync(out).size.toLocaleString('en-US')} bytes).`);
}

module.exports = { FILES, chromeManifest, firefoxManifest };
