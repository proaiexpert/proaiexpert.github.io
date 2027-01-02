/* Explicit Native P2.3 runtime contract. Historical R2 verifier/manifest stay unchanged.
   This adapter preserves every R2 model/provenance/witness/formula assertion, changes
   only the two reviewed runtime pins for this release, and additionally enforces
   byte-identical runtime, media/dependencies and the active EN/RU bootstrap. */
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const scriptRoot = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== '--root')) throw Error('usage: verify-proai-native-p23.mjs [--root <source-or-site>]');
const root = resolve(args[1] || scriptRoot);
const profilePath = 'provenance/release-contracts/native-p23-r43.json';
const hash = x => createHash('sha256').update(x).digest('hex');
const lf = x => Buffer.from(x.toString('utf8').replace(/\r\n/g,'\n'));
const expectedProfileSha = '8f3b2a3a80d5ec24ba9cf316a38925c99c85f0bec431cfdb5cdbb00bdc05fe15';
const check = (ok, label) => {if (!ok) throw Error(label)};
const raw = rel => readFile(resolve(root, rel));
async function pin(rel, hashes) {
  const bytes = await raw(rel);
  check(Array.isArray(hashes) && hashes.includes(hash(bytes)), 'Native P2.3 protected byte hash mismatch: '+rel);
  return bytes;
}
const MANIFEST = 'provenance/proai-cube/r1/integrity-manifest.json';
const LEGACY = 'scripts/verify-proai-cube-integrity-r2.mjs';
const runtime = 'assets/js/proai-hero-cube-r1/source-final-motion-r2-touch-auto-45-r1.js';
const boot = 'assets/js/proai-hero-cube-r1/bootstrap-golden-r1-2.js';
const profileBytes = await raw(profilePath);
check(hash(lf(profileBytes)) === expectedProfileSha, 'Native P2.3 immutable profile digest mismatch');
const p = JSON.parse(profileBytes);
check(p.schema==='proai.release.contract.v1' && p.release_id==='native-p23-r43'
  && p.approved_candidate_commit==='0f78eeaf58c6eedfbe6ff845af16bb63eae3fa6a'
  && p.legacy_base_commit==='08999eebbd04cc9e4a90c8026e89a62f1b20f59e','Native P2.3 profile identity mismatch');
const c = p.legacy_cube;
check(c.manifest===MANIFEST,'historical R2 manifest path mismatch');
const old = JSON.parse(await pin(MANIFEST,c.manifest_sha256));
await pin(LEGACY,c.verifier_sha256);
const changed = Object.keys(c.runtime_overrides).sort();
check(JSON.stringify(changed)===JSON.stringify([boot,runtime].sort()),'native release must override exactly two reviewed runtime paths');
const keep = Object.keys(old.hashes).filter(k=>!changed.includes(k)).sort();
check(JSON.stringify(keep)===JSON.stringify(Object.keys(c.unchanged).sort()),'R2 historical protected-file coverage mismatch');
for (const rel of keep) check(old.hashes[rel]===c.unchanged[rel],'R2 historical pin changed: '+rel);
const current = JSON.parse(JSON.stringify(old));
for (const rel of changed) {
  const v=c.runtime_overrides[rel];
  check(old.hashes[rel]===v.legacy_normalized_sha256,'historic runtime pin mismatch: '+rel);
  const bytes=await pin(rel,v.approved_raw_sha256);
  check(hash(lf(bytes)).toUpperCase()===v.approved_normalized_sha256,'approved native runtime normalized pin mismatch: '+rel);
  current.hashes[rel]=v.approved_normalized_sha256;
}
for (const [rel, pins] of Object.entries(p.cube_assets)) await pin(rel,pins);
const renderer=(await raw(runtime)).toString('utf8');
const bootstrap=(await raw(boot)).toString('utf8');
// These named behaviors were independently observed; immutable bytes are the primary guard.
for(const marker of [
  "const GLB_URL = new URL('../../models/proai-cube/proai-cube-r1.glb?sha=2A97D4671F5A', import.meta.url)",
  "const EXPECTED_GLB_SHA256 = '2A97D4671F5AED2E23E5688081C53E1E234A525CF145C6A89BA4C9909FB2B480'",
  "controls.disconnect()", "canvas.style.removeProperty('touch-action')",
  'Math.abs(dx) <= Math.abs(travelY)', "const dy = event.pointerType === 'touch' ? 0 : travelY",
  'canvas.setPointerCapture?.(event.pointerId)', "canvas.addEventListener('pointercancel'",
  "new IntersectionObserver", "gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)",
  'gl.clientWaitSync(firstDraw, 0, 0)', 'presentationSimTimeMs > 0',
  'prefers-reduced-motion: reduce', 'ProAI Cube GLB integrity mismatch'
]) check(renderer.includes(marker),'Native P2.3 renderer behavior missing: '+marker);
for(const marker of ["await import('./source-final-motion-r2-touch-auto-45-r1.js?v=live-1')",
  'await initialized', 'await moving', "canvas.addEventListener('webglcontextlost', () => setLive(false))",
  "canvas.addEventListener('webglcontextrestored'", "document.documentElement.dataset.goldenCubeReady = 'true'",
  "document.documentElement.dataset.goldenCubeReady = 'error'","prefers-reduced-motion: reduce",
  "const isLive = () => slot.dataset.cubeMounted === 'true'"]) check(bootstrap.includes(marker),'Native P2.3 boot behavior missing: '+marker);
function attr(tag,name) {
  const m=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*([\x22\x27])(.*?)\\1','i'));
  return m?.[2];
}
function exactly(tags, name, value) {return tags.filter(t=>attr(t,name)===value).length===1;}
for(const rel of ['index.html','ru/index.html']) {
  const html=(await raw(rel)).toString('utf8');
  const scripts=[...html.matchAll(/<script\b[^>]*>/gi)].map(m=>m[0]);
  const links=[...html.matchAll(/<link\b[^>]*>/gi)].map(m=>m[0]);
  const maps=[...html.matchAll(/<script\b[^>]*type=["']importmap["'][^>]*>([^]*?)<\/script>/gi)];
  check(maps.length===1,rel+': expected one importmap');
  const imports=JSON.parse(maps[0][1]).imports;
  check(Object.keys(imports).length===2 && imports.three==='/assets/vendor/three-r180/build/three.module.min.js'
    && imports['three/addons/']==='/assets/vendor/three-r180/examples/jsm/',rel+': exact native three.js import graph mismatch');
  const active=scripts.filter(t=>attr(t,'src')?.includes('/proai-hero-cube-r1/'));
  check(active.length===1 && attr(active[0],'type')==='module' && attr(active[0],'src')==='/'+boot+'?v=p1b-media',
    rel+': wrong or duplicate active native boot target');
  const preloads=links.filter(t=>attr(t,'rel')==='modulepreload');
  check(exactly(preloads,'href','/'+runtime+'?v=live-1'),rel+': exact native runtime preload missing');
  const loaderLinks=links.filter(t=>attr(t,'rel')==='preload');
  check(exactly(loaderLinks,'href','/assets/models/proai-cube/proai-cube-r1.glb?sha=2A97D4671F5A'),rel+': protected GLB preload mismatch');
  check(exactly(loaderLinks,'href','/assets/models/proai-cube/first-frame.webp'),rel+': exact first frame preload missing');
  const videos=[...html.matchAll(/<video\b[^>]*>/gi)].map(m=>m[0]).filter(t=>attr(t,'class')==='proai-cube-intro');
  check(videos.length===1&&attr(videos[0],'poster')==='/assets/models/proai-cube/first-frame.webp',rel+': protected intro poster missing');
  const sources=[...html.matchAll(/<source\b[^>]*>/gi)].map(m=>m[0]);
  check(exactly(sources,'data-src','/assets/models/proai-cube/entry-turn.mp4'),rel+': original intro recording missing');
  const imgs=[...html.matchAll(/<img\b[^>]*>/gi)].map(m=>m[0]).filter(t=>attr(t,'class')==='proai-cube-intro-fallback');
  check(imgs.length===1&&attr(imgs[0],'data-src')==='/assets/models/proai-cube/entry-turn.webp',rel+': original animated fallback missing');
  check((html.match(/<canvas\b[^>]*id=["']cube-canvas["']/gi)||[]).length===1,rel+': exactly one native hero canvas required');
}
// Run the unchanged legacy verifier, retaining GLB parse/identity/witness and EVERY old protected item.
// Only the two exact approved versioned runtime hashes differ, in a temporary manifest; no source edits.
const temp=await mkdtemp(join(tmpdir(),'proai-native-p23-'));
try {
  const manifest=join(temp,'manifest.json');
  await writeFile(manifest,JSON.stringify(current));
  const child=spawnSync(process.execPath,[resolve(root,LEGACY)],{
    env:{...process.env,PROAI_CUBE_ROOT:root,PROAI_CUBE_MANIFEST:manifest},stdio:'inherit'
  });
  check(child.status===0 && !child.error,'unchanged R2 provenance/integrity verification failed');
}finally{await rm(temp,{recursive:true,force:true});}
console.log('Native P2.3 release integrity PASS – exact 2 reviewed runtime overrides, original R2 model/formula/provenance, '+Object.keys(p.cube_assets).length+' extra asset pins, EN/RU active boot & behavior.');
