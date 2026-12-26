import http from 'node:http';
import { readFile } from 'node:fs/promises';
import {services} from './seo-content.mjs';
const port = Number(process.env.PORT || 3000);
const files = new Map([['/', 'index.html'], ['/index.html', 'index.html'], ['/contact.html', 'contact.html'], ['/styles.css', 'styles.css'], ['/app.js', 'app.js'], ['/ja.png', 'ja.png'], ['/alternative.html', 'alternative.html'], ['/alternative.css', 'alternative.css'], ['/alternative.js', 'alternative.js']]);
const types = {html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png'};
types.webp='image/webp';types.ico='image/x-icon';types.svg='image/svg+xml';types.woff2='font/woff2';types.xml='application/xml; charset=utf-8';types.txt='text/plain; charset=utf-8';
types.mp4='video/mp4';types.vtt='text/vtt; charset=utf-8';
for(const file of ['toume-film.mp4','toume-film.webp','captions-en.vtt','captions-pl.vtt', 'toume-film-pl.mp4', 'toume-film-pl.webp', 'captions-pl-film.vtt'])files.set('/video/'+file,'video/'+file);
for(const file of ['brand.css','brand.js','seo.css','seo.js','navigation.js','viewers.css','viewers.js','viewer-core.js','robots.txt','sitemap.xml','google4ac4dc9bc8f1ae26.html','logo/logo_transp_small.png','logo/logo_transp_big.png','ja.webp','og-image.png','favicon.ico','favicon.svg','apple-touch-icon.png','fonts/manrope-latin.woff2','fonts/manrope-latin-ext.woff2','404.html'])files.set('/'+file,file);
for(const lang of ['en','pl'])for(const slug of ['',...services.map(s=>s.slug+'/'),'about/','contact/'])files.set(`/${lang}/${slug}`,`${lang}/${slug}index.html`);
files.set('/thanks.html','thanks.html');
files.set('/thanks.js','thanks.js');
http.createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const file = files.get(path);
  if (!file) { response.writeHead(404, {'Content-Type':types.html}); response.end(await readFile(new URL('dist/404.html', import.meta.url)).catch(() => 'Not found')); return; }
  try {
    const body = await readFile(new URL('dist/'+file, import.meta.url));
    // Browsers need byte ranges to seek within the film. GitHub Pages supports them natively.
    const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.range||'');
    if(range&&Number(range[1])<body.length){
      const start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):body.length-1,body.length-1);
      response.writeHead(206,{'Content-Type':types[file.split('.').pop()],'Accept-Ranges':'bytes','Content-Range':`bytes ${start}-${end}/${body.length}`,'Content-Length':end-start+1});
      response.end(body.subarray(start,end+1));return;
    }
    response.writeHead(200, {'Content-Type':types[file.split('.').pop()], 'X-Content-Type-Options':'nosniff'});
    response.end(body);
  } catch { response.writeHead(500); response.end('Unable to load page'); }
}).listen(port, '127.0.0.1', () => console.log(`toumé is running at http://localhost:${port}`));
