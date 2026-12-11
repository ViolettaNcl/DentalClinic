import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../../'+p, import.meta.url), 'utf8');
test('premium auth retains the real account fields and consent',()=>{
 const h=read('wwwroot/pages/header.html');
 assert.equal((h.match(/class="dc-auth-body"/g)||[]).length,2);
 assert.equal((h.match(/class="dc-auth-password-toggle"/g)||[]).length,2);
 assert.match(h,/name="termsAccepted" required/);
 assert.match(h,/name="adultConfirmed" required/);
 assert.match(h,/minlength="8" autocomplete="new-password"/);
});
test('auth uses a bounded scrollable surface and scoped responsive layout',()=>{
 const css=read('wwwroot/assets/css/global.css');
 assert.match(css,/--dc-auth-vv-height,100dvh/);
 assert.match(css,/max-height:100%;margin:0;padding:0/);
 assert.match(css,/\.dc-auth-body\{min-height:0;overflow-y:auto/);
 assert.match(css,/\.dc-price-disclosure>a::after/);
 const js=read('wwwroot/assets/js/managers/auth/authManager.js');
 assert.match(js,/visualViewport\?\.addEventListener\('resize'/);
 assert.match(js,/document\.documentElement\.classList\.remove\('dc-auth-open'\)/);
});
test('all supported languages have the premium auth strings',()=>{
 for(const lang of ['en','ru','fr','el','ar']){
  const d=JSON.parse(read('wwwroot/assets/i18n/'+lang+'.json'));
  for(const key of ['auth_login_subtitle','auth_signup_subtitle','auth_show_password','auth_hide_password'])assert.ok(d[key]?.trim(),lang+' '+key);
 }
});
