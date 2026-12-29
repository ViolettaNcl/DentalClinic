import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('About keeps original copy, nine advantages, five document cards and four philosophy principles',()=>{
 const h=read('wwwroot/pages/about.html');
 const keys=['about_h1','about_h3','about_p1','about_p2','about_p3','about_advantages_title','about_certificates_title','about_philosophy_title','about_phil_p1','about_phil_p2','about_phil_p3',...Array.from({length:9},(_,i)=>'about_adv_'+(i+1)),...Array.from({length:5},(_,i)=>'cert_'+(i+1)+'_title'),...Array.from({length:4},(_,i)=>'about_phil_li_'+(i+1))];
 for(const key of keys)assert.equal((h.match(new RegExp('data-i18n="'+key+'"','g'))||[]).length,1,key);
 assert.equal((h.match(/class="card cert-card"/g)||[]).length,5);
 assert.equal((h.match(/class="card__icon-circle dc-about-document-preview"/g)||[]).length,5);
 for(const img of ['about-lounge-gold.webp','about-team-gold.webp','about-consultation-gold.webp'])assert.ok(h.includes('/assets/images/Page_about/'+img));
 assert.ok(!h.includes('doc_finale_'));
 assert.ok(!h.includes('dc-doctors-finale'));
});
test('About luxury styling is responsive and scoped, with readable document artwork',()=>{
 const css=read('wwwroot/assets/css/pages/about.css');
 assert.ok(css.includes('.dc-about-premium .dc-about-hero'));
 assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'));
 assert.ok(css.includes('object-fit:contain'));
 assert.ok(css.includes('prefers-reduced-motion:reduce'));
 assert.ok(read('wwwroot/assets/css/pages/about-media.css').includes('--dc-about-hero-art'));
});

test('all four approved About PNG originals are preserved and their optimized WebP derivatives are referenced by the page',()=>{
 const h=read('wwwroot/pages/about.html');
 const css=read('wwwroot/assets/css/pages/about-media.css');
 for(const name of ["about-hero-gold.png","about-lounge-gold.png","about-team-gold.png","about-consultation-gold.png"]){
  const p='wwwroot/assets/images/Page_about/'+name;
  const bytes=readFileSync(new URL('../../'+p,import.meta.url));
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.ok(bytes.length>100000,name);
  const runtime=name.replace(/\.png$/,'.webp');
  const webp=readFileSync(new URL('../../wwwroot/assets/images/Page_about/'+runtime,import.meta.url));
  assert.equal(webp.subarray(0,4).toString(),'RIFF');
  assert.equal(webp.subarray(8,12).toString(),'WEBP');
  assert.ok(webp.length<bytes.length*0.2,runtime+' exceeds bandwidth budget');
  assert.ok(h.includes('/assets/images/Page_about/'+runtime)||css.includes('/assets/images/Page_about/'+runtime),runtime);
 }
 assert.doesNotMatch(h,/data-i18n="about_illustrative_image"/);
 for(const lang of ['en','ru','fr','el','ar'])assert.ok(JSON.parse(read('wwwroot/assets/i18n/'+lang+'.json')).about_illustrative_image);
});
