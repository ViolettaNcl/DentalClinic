import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync('wwwroot/pages/services.html','utf8');
test('approved catalogue has eight native detail links and twelve separate WebP images',()=>{
 const ids=['cosmetic','fillings','crowns','implants','root-canal','bridges','extractions','dentures'];
 const pages=['cosmetic-treatments','fillings','crowns','implants','root-canal','bridges','extractions','prosthetics'];
 for(let i=0;i<ids.length;i++){
  const re=new RegExp('id="'+ids[i]+'"[^>]*>\\s*<a class="dc-service-card-link" href="/pages/services/'+pages[i]+'\\.html"');
  assert.match(html,re);
  assert.ok(fs.existsSync('wwwroot/pages/services/'+pages[i]+'.html'));
 }
 const images=[...html.matchAll(/src="(\/assets\/images\/Page_services\/editorial\/[^"?]+\.webp)(?:\?[^"]*)?"/g)].map(m=>m[1]);
 assert.equal(images.length,12);assert.equal(new Set(images).size,12);
 for(const url of images){
  const b=fs.readFileSync('wwwroot'+url);
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 }
 assert.equal((html.match(/class="card tech-card"/g)||[]).length,4);
 assert.match(html,/class="dc-price-disclosure"/);
});
test('catalogue remains compact and respects reduced motion',()=>{
 const css=fs.readFileSync('wwwroot/assets/css/pages/services.css','utf8');
 assert.match(css,/repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(css,/repeat\(2,minmax\(0,1fr\)\)/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 const js=fs.readFileSync('wwwroot/assets/js/managers/public/servicesManager.js','utf8');
 assert.match(js,/formatStartingPrice\(amount, lang, getCurrencyQuote\(\)\)/);
 assert.doesNotMatch(js,/window\.location\.href\s*=/);
});

test('all twelve editorial photos retain native HD dimensions',()=>{
 const images=[...html.matchAll(/src="(\/assets\/images\/Page_services\/editorial\/[^"?]+\.webp)(?:\?[^"]*)?" width="(\d+)" height="(\d+)"/g)];
 assert.equal(images.length,12);
 for(const [,url,width,height] of images){const b=fs.readFileSync('wwwroot'+url);assert.ok(b.length>80000,url);assert.ok(Number(width)>=1500,url);assert.ok(Number(height)>=850,url);assert.equal(b.toString('ascii',8,12),'WEBP');let offset=12;let found=false;while(offset+8<=b.length){const tag=b.toString('ascii',offset,offset+4),n=b.readUInt32LE(offset+4),p=offset+8;if(tag==='VP8 '){assert.equal(b.readUInt16LE(p+6)&0x3fff,Number(width));assert.equal(b.readUInt16LE(p+8)&0x3fff,Number(height));found=true;break;}if(tag==='VP8X'){assert.equal(b.readUIntLE(p+4,3)+1,Number(width));assert.equal(b.readUIntLE(p+7,3)+1,Number(height));found=true;break;}offset=p+n+(n%2);}assert.ok(found,url);}
});
