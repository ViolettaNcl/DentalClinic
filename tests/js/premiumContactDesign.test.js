import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('premium Contacts keeps original appointment and AI navigation controls',()=>{
 const h=read('wwwroot/pages/contact.html');
 for(const id of ['appointment-form','form-name','form-phone','form-date','form-comment','use-profile-phone-btn','map-experience','route-companion','smart-map-panel','route-origin-input','route-use-location','route-build-on-map','route-reset-map','route-open-external','route-ai-score','route-ai-meter','map-route-eta','map-route-distance','route-result','clinic-map-interaction-zone'])assert.equal((h.match(new RegExp('id="'+id+'"','g'))||[]).length,1,id);
 for(const mode of ['driving','walking','transit'])assert.ok(h.includes('data-route-mode="'+mode+'"'));
 assert.match(h,/name="bookingNotice"/);assert.match(h,/name="bookingAdult"/);assert.match(h,/class="location-section ai-location-section" hidden/);
 assert.equal((h.match(/data-clinic-field=/g)||[]).length,4);
 assert.match(h,/id="appointment-form"[\s\S]*class="faq-block"[\s\S]*id="map-experience"/);
});
test('new contact styles are scoped and the page has responsive layout',()=>{
 const c=read('wwwroot/assets/css/pages/contact.css');
 assert.match(c,/\.dc-contact-premium \.ai-map-shell/);assert.match(c,/\.dc-contact-premium \.ai-location-section\[hidden\]/);
 assert.match(c,/\.dc-contact-premium \.contact-form-row\{flex-direction:column/);
 const p=read('wwwroot/assets/css/pages/contact-photos.css');
 assert.match(p,/--dc-contact-reception/);assert.match(p,/--dc-contact-operatory/);
});
test('contact photo captions and FAQ are localized',()=>{
 for(const lang of ['en','ru','fr','el','ar']){const d=JSON.parse(read('wwwroot/assets/i18n/'+lang+'.json'));for(const key of ['contact_illustrative_interior','contact_faq_intro','contact_faq_change_q','contact_faq_change_a','contact_faq_route_q'])assert.ok(d[key]?.trim(),lang+' '+key);}
});


test('champagne accents and decorative motion preserve accessibility',()=>{
 const c=read('wwwroot/assets/css/pages/contact.css');
 assert.ok(c.includes('--dc-c-gold:#c9a363'));
 assert.ok(c.includes('dcContactGoldSweep'));
 assert.ok(c.includes('dcContactGoldWave'));
 assert.ok(c.includes('prefers-reduced-motion:no-preference'));
 assert.ok(c.includes('prefers-reduced-motion:reduce'));
 assert.ok(c.includes('pointer-events:none;opacity:0;background:linear-gradient(110deg'));
});
