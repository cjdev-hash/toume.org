import { mkdir, readFile, writeFile, copyFile, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildSeo } from './seo-build.mjs';

// Only these files are published. Briefs, tooling, and the classic design stay out.
const assets = ['alternative.css', 'alternative.js', 'app.js', 'brand.css', 'brand.js', 'seo.css', 'seo.js', 'navigation.js', 'viewers.css', 'viewers.js', 'viewer-core.js', 'ja.webp', 'og-image.png', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'CNAME', 'thanks.html', 'thanks.js', 'ai-costs.css', 'ai-costs.js', 'google4ac4dc9bc8f1ae26.html'];
const output = new URL('./dist/', import.meta.url);
await mkdir(output, { recursive: true });
const expected = new Set([...assets, 'logo', 'fonts', 'video', 'en', 'pl', '404.html', 'robots.txt', 'sitemap.xml', 'index.html', 'contact.html', 'alternative.html', '.nojekyll']);
for (const file of await readdir(output)) {
  assert.ok(expected.has(file), `Unexpected file in dist: ${file}. Review it before deploying.`);
}
for (const file of assets) await copyFile(new URL(file, import.meta.url), new URL(file, output));
await mkdir(new URL('logo/', output), { recursive: true });
for (const file of ['logo_transp_small.png', 'logo_transp_big.png']) {
  await copyFile(new URL(`logo/${file}`, import.meta.url), new URL(`logo/${file}`, output));
}
await mkdir(new URL('fonts/', output), { recursive: true });
for (const file of ['manrope-latin.woff2', 'manrope-latin-ext.woff2']) await copyFile(new URL(`fonts/${file}`, import.meta.url), new URL(`fonts/${file}`, output));
const film = ['toume-film.mp4', 'toume-film.webp', 'captions-en.vtt', 'captions-pl.vtt', 'toume-film-pl.mp4', 'toume-film-pl.webp', 'captions-pl-film.vtt'];
await mkdir(new URL('video/', output), { recursive: true });
for (const file of film) await copyFile(new URL(`video/${file}`, import.meta.url), new URL(`video/${file}`, output));
for (const [source, target] of [['alternative.html', 'index.html'], ['contact.html', 'contact.html']]) {
  let html = await readFile(new URL(source, import.meta.url), 'utf8');
  html = html.replaceAll('href="alternative.html', 'href="index.html');
  html = html.replace('</head>', `  <link rel="canonical" href="https://toume.org/${target === 'index.html' ? '' : target}">\n</head>`);
  if (target === 'index.html') html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><p class="no-script">toumé: Doradztwo technologiczne / Technology consulting.<br>Włącz JavaScript, aby poznać ofertę i przygotować zapytanie.<br>Enable JavaScript to explore the website and prepare an enquiry.</p></noscript>');
  await writeFile(new URL(target, output), html);
}
// Preserve old preview bookmarks without publishing a second homepage.
await writeFile(new URL('alternative.html', output), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>toumé</title><script>location.replace("./"+location.search+location.hash)</script><a href="./">toumé</a></html>');
await writeFile(new URL('.nojekyll', output), '');
await buildSeo(output);
// Tag scripts and styles with a content hash, so browsers never pair a new page with an old cached file.
const versions = {};
for (const file of assets.filter(name => /\.(css|js)$/.test(name))) versions[file] = createHash('sha256').update(await readFile(new URL(file, output))).digest('hex').slice(0, 10);
async function versionAssets(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) await versionAssets(new URL(entry.name + '/', directory));
    else if (entry.name.endsWith('.html')) {
      const file = new URL(entry.name, directory), html = await readFile(file, 'utf8');
      await writeFile(file, html.replace(/((?:src|href)="\/?)([\w-]+\.(?:css|js))"/g, (match, start, name) => versions[name] ? `${start}${name}?v=${versions[name]}"` : match));
    }
  }
}
await versionAssets(output);
const homepage = await readFile(new URL('index.html', output), 'utf8');
assert.ok(homepage.includes('id="story"'), 'The guided design must be the homepage.');
assert.equal((await readFile(new URL('CNAME', output), 'utf8')).trim(), 'toume.org');
async function verifyPublicTree(directory,relative=''){
 for(const entry of await readdir(directory,{withFileTypes:true})){
  const path=relative+entry.name;
  if(entry.isDirectory()){
   assert.ok(['logo','fonts','video','en','pl'].includes(path)||/^(en|pl)\/[^/]+$/.test(path),`Unexpected deployment directory: ${path}`);
   await verifyPublicTree(new URL(entry.name+'/',directory),path+'/');
  }else if(relative==='')assert.ok(expected.has(entry.name),`Unexpected deployment file: ${path}`);
  else if(relative==='fonts/')assert.ok(/^manrope-latin(-ext)?\.woff2$/.test(entry.name),`Unexpected font asset: ${path}`);
  else if(relative==='logo/')assert.ok(['logo_transp_small.png','logo_transp_big.png'].includes(entry.name),`Unexpected logo asset: ${path}`);
  else if(relative==='video/')assert.ok(film.includes(entry.name),`Unexpected film asset: ${path}`);
  else assert.equal(entry.name,'index.html',`Unexpected nested deployment file: ${path}`);
 }
}
await verifyPublicTree(output);
console.log('Built dist/: guided homepage, contact page, assets, and toume.org configuration.');
