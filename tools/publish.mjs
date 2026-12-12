// Copies approved customer sites from the Heedifi API to /<slug>/ in this repo (served by GitHub
// Pages at studio.heedifi.com/<slug>/). Run by .github/workflows/publish.yml. Only approved,
// public content is in the feed. Sites that leave the feed (for example a refund) are removed.
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { dirname, join, normalize } from 'node:path';

const API = (process.env.HEEDIFI_API || 'https://heedifi-api.heedifi.workers.dev').replace(/\/$/, '');
const MANIFEST = 'sites.json';
const SLUG = /^[a-z0-9][a-z0-9-]{0,48}$/;
const RESERVED = new Set(['order', 'thanks', 'terms', 'privacy', 'css', 'js', 'img', 'fonts', 'tools', 'sites']);

const get = async (path) => {
  const r = await fetch(API + path, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
};
const safePath = (slug, p) => {
  const n = normalize(String(p)).replace(/^\/+/, '');
  if (n.startsWith('..') || n.includes('/../') || !/^[a-z0-9._/-]+$/i.test(n) || !/\.(html|css|png|jpg)$/.test(n)) throw new Error(`bad path ${p}`);
  return join(slug, n);
};

const old = JSON.parse(await readFile(MANIFEST, 'utf8').catch(() => '{}'));
const { sites } = await get('/studio/published.json');
const next = {};
let changed = 0;
for (const s of sites) {
  if (!SLUG.test(s.slug) || RESERVED.has(s.slug)) { console.warn(`skipping slug ${s.slug}`); continue; }
  next[s.slug] = s.updated_at;
  if (old[s.slug] === s.updated_at) continue;
  const site = await get(`/studio/published/${encodeURIComponent(s.slug)}`);
  await rm(s.slug, { recursive: true, force: true });
  for (const f of site.files) {
    const out = safePath(s.slug, f.path);
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, f.base64 !== undefined ? Buffer.from(f.base64, 'base64') : f.text);
  }
  console.log(`published ${s.slug} (${site.files.length} files)`);
  changed++;
}
for (const slug of Object.keys(old)) {
  if (!(slug in next) && SLUG.test(slug) && !RESERVED.has(slug)) { await rm(slug, { recursive: true, force: true }); console.log(`removed ${slug}`); changed++; }
}
await writeFile(MANIFEST, JSON.stringify(next, null, 2) + '\n');
console.log(`${changed} change(s)`);
