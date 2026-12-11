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
 for(const img of ['interior.jpg','dentists.jpg','philosophy.jpg'])assert.ok(h.includes('/assets/images/Page_about/'+img));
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
