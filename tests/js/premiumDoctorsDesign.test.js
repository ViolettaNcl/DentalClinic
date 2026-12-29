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
test('Doctors premium layout keeps portraits full bleed and supports reduced motion',()=>{
 const c=read('wwwroot/assets/css/pages/doctors.css');
 assert.ok(c.includes('.dc-doctors-premium .doctor-card__photo img'));
 assert.ok(c.includes('object-fit:cover'));
 assert.ok(c.includes('prefers-reduced-motion:reduce'));
});


test('doctor statistics use one-shot viewport triggers and keep ratings exact',()=>{
 const js=read('wwwroot/assets/js/managers/public/doctorsPage.js');
 assert.ok(js.includes("document.querySelectorAll('.doctor-card__stats')"));
 assert.ok(js.includes("group.dataset.counted = '1'"));
 assert.ok(js.includes('observer.unobserve(target)'));
 assert.ok(js.includes('requestAnimationFrame(tick)'));
 assert.ok(js.includes('el.textContent = raw'));
 assert.ok(js.includes("visual.setAttribute('aria-hidden', 'true')"));
 assert.ok(js.includes("typeof IntersectionObserver !== 'function'"));
 assert.ok(js.includes('motion.matches || document.hidden'));
 const c=read('wwwroot/assets/css/pages/doctors.css');
 assert.ok(c.includes('dcDoctorsStatSweep'));
 assert.ok(c.includes('dcDoctorsSkillReveal'));
 assert.ok(c.includes('font-variant-numeric:tabular-nums'));
});

test('approved Doctors composition includes hero and finale artwork, original portrait lighting and all translations',()=>{
 const h=read('wwwroot/pages/doctors.html');
 assert.ok(h.includes('data-i18n="doc_finale_lead"'));
 assert.equal((h.match(/class="dc-portrait-ribbons"/g)||[]).length,2);
 assert.equal((h.match(/class="dc-book-icon"/g)||[]).length,3);
 assert.ok(h.includes('/assets/css/pages/doctors-media.css'));
 for(const l of ['en','ru','fr','el','ar']){const d=JSON.parse(read('wwwroot/assets/i18n/'+l+'.json'));for(const k of ["doc_hero_lead","doc_hero_accent","doc_hero_intro","doc_finale_lead","doc_finale_accent","doc_finale_intro","doc_finale_btn"])assert.ok(d[k]?.trim(),l+' '+k);}
 const c=read('wwwroot/assets/css/pages/doctors.css');
 assert.ok(c.includes("var(--dc-doctors-hero-art)"));
 assert.ok(c.includes("var(--dc-doctors-finale-art)"));
 for(const name of ['gold-ribbons.svg','portrait-gold-ribbons.svg','gold-tooth.svg'])assert.ok(read('wwwroot/assets/images/Page_doctors/'+name).includes('<svg'));
});


test('doctor quote decorations occupy their own grid cell without obscuring localized copy',()=>{
 const c=read('wwwroot/assets/css/pages/doctors.css');
 const rules=c.slice(c.indexOf('/* Approach / Philosophy:'));
 assert.ok(rules.includes('grid-template-areas:"mark heading" "copy copy"'));
 assert.ok(rules.includes('position:static'));
 assert.ok(rules.includes('grid-area:copy'));
 assert.ok(rules.includes('overflow-wrap:anywhere'));
 assert.ok(rules.includes('grid-template-columns:18px minmax(0,1fr)'));
 assert.ok(rules.includes('[dir=rtl]'));
 const h=read('wwwroot/pages/doctors.html');
 assert.equal((h.match(/class="doctor-card__quote"/g)||[]).length,2);
});


test('education and certificates have separate bullet and text columns',()=>{
 const h=read('wwwroot/pages/doctors.html');
 assert.equal((h.match(/class="dc-edu-copy"/g)||[]).length,6);
 assert.ok(h.includes('data-i18n="doc2_edu3_strong"'));
 const c=read('wwwroot/assets/css/pages/doctors.css').split('/* Education / Certificates:')[1];
 assert.ok(c.includes('grid-template-columns:9px minmax(0,1fr)'));
 assert.ok(c.includes('column-gap:12px'));
 assert.ok(c.includes('position:static'));
 assert.ok(c.includes('overflow-wrap:anywhere'));
});

test('Doctors preserves the approved originals and uses the independent emerald finale',()=>{
 const media=read('wwwroot/assets/css/pages/doctors-media.css');
 const html=read('wwwroot/pages/doctors.html');
 for(const name of ['doctors-hero-approved.png','doctors-finale-approved.png']){
  const bytes=readFileSync(new URL('../../wwwroot/assets/images/Page_doctors/'+name,import.meta.url));
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(bytes.readUInt32BE(16),2048);
  assert.equal(bytes.readUInt32BE(20),682);
 }
 const hero=readFileSync(new URL('../../wwwroot/assets/images/Page_doctors/doctors-hero-approved.webp',import.meta.url));
 assert.equal(hero.subarray(0,4).toString(),'RIFF');
 assert.equal(hero.subarray(8,12).toString(),'WEBP');
 assert.ok(hero.length<300000,'hero exceeds bandwidth budget');
 const finale=readFileSync(new URL('../../wwwroot/assets/images/Page_doctors/doctors-finale-emerald.webp',import.meta.url));
 assert.equal(finale.subarray(0,4).toString(),'RIFF');
 assert.equal(finale.subarray(8,12).toString(),'WEBP');
 assert.match(media,/--dc-doctors-hero-art:\s*url\('\/assets\/images\/Page_doctors\/doctors-hero-approved\.webp'\)/);
 assert.match(media,/--dc-finale-art:\s*url\('\/assets\/images\/Page_doctors\/doctors-finale-emerald\.webp'\)/);
 assert.match(media,/\.dc-doctors-finale-art\s*\{[^}]*background-image:\s*var\(--dc-finale-art\)[^}]*background-size:\s*auto 100%/s);
 assert.match(html,/doctors-media\.css\?v=[^"]*emerald-finale/);
 assert.match(html,/class="dc-doctors-finale-art" aria-hidden="true"/);
 assert.ok(media.includes('> .dc-doctors-ribbons'));
 assert.ok(media.includes('.dc-doctors-tooth'));
 assert.ok(media.includes('prefers-reduced-motion: reduce'));
 assert.ok(!media.includes('Page_index/home-technology.webp'));
});
