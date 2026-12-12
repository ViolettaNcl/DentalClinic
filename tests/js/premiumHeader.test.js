import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {phoneHref,nextHeaderScrollState} from '../../wwwroot/assets/js/core/premiumHeader.js';
test('contact link only accepts phone-like configured values',()=>{assert.equal(phoneHref('+7 (495) 123-45-67'),'tel:+74951234567');for(const v of [null,'','javascript:alert(1)','+7<script>','123','++71234567890'])assert.equal(phoneHref(v),null);});
test('shared header preserves both booking and account entry points and no fake contacts',()=>{const h=fs.readFileSync('wwwroot/pages/header.html','utf8');for(const id of ['hamburger','nav-menu','lang-btn','header-buttons','dc-mobile-auth','login-modal','signup-modal'])assert.match(h,new RegExp('id="'+id+'"'));assert.match(h,/contact\.html#appointment-form/);assert.doesNotMatch(h,/Примерная|999\) 123|495\) 123/);assert.match(h,/data-profile="phone"/);});
test('five locales provide header controls',()=>{for(const lang of ['ru','en','fr','el','ar']){const d=JSON.parse(fs.readFileSync('wwwroot/assets/i18n/'+lang+'.json','utf8'));for(const k of ['header_contact_action','header_book_short','header_menu','header_navigation','header_language'])assert.ok(d[k]?.trim());}});

test('directional header hides after scrolling down and reveals without returning to top',()=>{
 let state={hidden:false,anchor:0};
 for(const [y,pinned,hidden] of [[80,false,false],[160,false,true],[300,false,true],[295,false,true],[286,false,false],[291,false,false],[306,false,true],[320,true,false],[0,false,false]]){
  state=nextHeaderScrollState(state,y,108,pinned);assert.equal(state.hidden,hidden,'scrollY '+y);
 }
});
