import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('all homepage links and existing local media resolve',()=>{
 const html=fs.readFileSync('wwwroot/index.html','utf8');for(const m of html.matchAll(/(?:href|src)="(\/(?:pages|assets)\/[^"#]+)(?:#[^"]*)?"/g))assert.ok(fs.existsSync('wwwroot'+m[1]),m[1]);
 for(const lang of ['en','ru','fr','el','ar']){const d=JSON.parse(fs.readFileSync('wwwroot/assets/i18n/'+lang+'.json','utf8'));for(const m of html.matchAll(/data-i18n="(ph_[^"]+)"/g))assert.ok(d[m[1]],lang+':'+m[1]);}
 assert.match(html,/id="stat-rating-value">—</);assert.doesNotMatch(html,/150\+/);
});

test('all seven approved home images are actual WebP assets and portraits are labeled',()=>{
 const html=fs.readFileSync('wwwroot/index.html','utf8');
 for(const name of ["home-implants.webp","home-cosmetic.webp","home-fillings.webp","home-crowns.webp","home-technology.webp","home-doctor-male.webp","home-doctor-female.webp"]){
  assert.ok(html.includes('/assets/images/Page_index/'+name));
  const b=fs.readFileSync('wwwroot/assets/images/Page_index/'+name);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 }
 assert.equal((html.match(/data-i18n="ph_demo_portrait"/g)||[]).length,2);
});
