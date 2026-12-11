import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('About keeps original copy, nine advantages, five demo documents and four philosophy principles',()=>{
 const h=read('wwwroot/pages/about.html');
 const keys=['about_h1','about_h3','about_p1','about_p2','about_p3','about_advantages_title','about_certificates_title','about_philosophy_title','about_phil_p1','about_phil_p2','about_phil_p3',...Array.from({length:9},(_,i)=>'about_adv_'+(i+1)),...Array.from({length:5},(_,i)=>'cert_'+(i+1)+'_title'),...Array.from({length:4},(_,i)=>'about_phil_li_'+(i+1))];
 for(const key of keys)assert.equal((h.match(new RegExp('data-i18n="'+key+'"','g'))||[]).length,1,key);
 assert.equal((h.match(/class="card cert-card"/g)||[]).length,5);
 assert.equal((h.match(/class="card__icon-circle dc-about-document-preview"/g)||[]).length,5);
 for(const img of ['about-lounge-gold.png','about-team-gold.png','about-consultation-gold.png'])assert.ok(h.includes('/assets/images/Page_about/'+img));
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

test('all four approved About images are real local PNG files and are referenced by the page',()=>{
 const h=read('wwwroot/pages/about.html');
 const css=read('wwwroot/assets/css/pages/about-media.css');
 for(const name of ["about-hero-gold.png","about-lounge-gold.png","about-team-gold.png","about-consultation-gold.png"]){
  const p='wwwroot/assets/images/Page_about/'+name;
  const bytes=readFileSync(new URL('../../'+p,import.meta.url));
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.ok(bytes.length>100000,name);
  assert.ok(h.includes('/assets/images/Page_about/'+name)||css.includes('/assets/images/Page_about/'+name),name);
 }
 assert.equal((h.match(/data-i18n="about_illustrative_image"/g)||[]).length,4);
 for(const lang of ['en','ru','fr','el','ar'])assert.ok(JSON.parse(read('wwwroot/assets/i18n/'+lang+'.json')).about_illustrative_image);
});
