import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('Doctors retains both original profiles, images and full translated details',()=>{
 const h=read('wwwroot/pages/doctors.html');
 for(const id of [1,2]){
  assert.ok(h.includes('/assets/images/Page_doctors/Doctor'+id+'.jpg'));
  for(const key of ['name','role','desc','btn',...Array.from({length:6},(_,i)=>'skill'+(i+1))])assert.ok(h.includes('data-i18n="doc'+id+'_'+key+'"'));
 }
 for(const key of ['doc1_badge','doc1_edu1_strong','doc1_edu1_text','doc_edu2_strong','doc1_edu2_text','doc_edu3_strong','doc1_edu3_text','doc2_edu2_text','doc2_edu3_strong','doc2_edu3_text','doc1_approach_text','doc2_philosophy_text'])assert.ok(h.includes('data-i18n="'+key+'"'),key);
 assert.equal((h.match(/class="doctor-card__stats"/g)||[]).length,2);
 assert.equal((h.match(/>5\/5<\/div>/g)||[]).length,2);
});
test('Doctors premium layout keeps portraits uncropped and supports reduced motion',()=>{
 const c=read('wwwroot/assets/css/pages/doctors.css');
 assert.ok(c.includes('.dc-doctors-premium .doctor-card__photo img'));
 assert.ok(c.includes('object-fit:contain'));
 assert.ok(c.includes('prefers-reduced-motion:reduce'));
});
