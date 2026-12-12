import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('all homepage links and existing local media resolve',()=>{
 const html=fs.readFileSync('wwwroot/index.html','utf8');for(const m of html.matchAll(/(?:href|src)="(\/(?:pages|assets)\/[^"#]+)(?:#[^"]*)?"/g))assert.ok(fs.existsSync('wwwroot'+m[1]),m[1]);
 for(const lang of ['en','ru','fr','el','ar']){const d=JSON.parse(fs.readFileSync('wwwroot/assets/i18n/'+lang+'.json','utf8'));for(const m of html.matchAll(/data-i18n="(ph_[^"]+)"/g))assert.ok(d[m[1]],lang+':'+m[1]);}
 assert.match(html,/id="stat-rating-value">—</);assert.doesNotMatch(html,/150\+/);
});

test('five home WebP photos and both original Doctors portraits resolve',()=>{
 const html=fs.readFileSync('wwwroot/index.html','utf8');
 for(const name of ["home-implants.webp","home-cosmetic.webp","home-fillings.webp","home-crowns.webp","home-technology.webp"]){
  assert.ok(html.includes('/assets/images/Page_index/'+name));
  const b=fs.readFileSync('wwwroot/assets/images/Page_index/'+name);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 }
 const doctors=fs.readFileSync('wwwroot/pages/doctors.html','utf8');
 for(const name of ['Doctor1.jpg','Doctor2.jpg']){
  const url='/assets/images/Page_doctors/'+name;
  assert.ok(html.includes(url));assert.ok(doctors.includes(url));
  const b=fs.readFileSync('wwwroot'+url);assert.equal(b[0],255);assert.equal(b[1],216);
 }
 assert.doesNotMatch(html,/home-doctor-(male|female)\.webp/);
 assert.doesNotMatch(html,/data-i18n="ph_demo_portrait"/);
});

test('luxe home keeps review controls and progressive native FAQ',()=>{const html=fs.readFileSync('wwwroot/index.html','utf8');for(const id of ['reviews-track','reviews-avg-score','reviews-count','reviews-sort','reviews-prev','reviews-next','reviews-dots'])assert.ok(html.includes('id="'+id+'"'));assert.equal((html.match(/<details>/g)||[]).length,5);assert.match(html,/homeLuxeMotion\.js/);const css=fs.readFileSync('wwwroot/assets/css/pages/home-premium.css','utf8');assert.match(css,/ph-gold-light/);assert.match(css,/prefers-reduced-motion:reduce/);});
