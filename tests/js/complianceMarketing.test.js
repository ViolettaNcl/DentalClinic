import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {COMPLIANCE_LOCALES} from '../../wwwroot/assets/js/core/complianceLocales.js';
test('all marketing and overview labels exist in every language',()=>{
 assert.deepEqual(Object.keys(COMPLIANCE_LOCALES).sort(),['ar','el','en','fr','ru']);
 for(const d of Object.values(COMPLIANCE_LOCALES)){assert.deepEqual(Object.keys(d),Object.keys(COMPLIANCE_LOCALES.ru));assert.ok(Object.values(d).every(x=>x.trim()));}
});
test('marketing opt-in is hidden until verified server state permits it',()=>{
 const html=fs.readFileSync('wwwroot/pages/legal.html','utf8');
 assert.match(html,/id="marketing-allow"[^>]*hidden/);
 const js=fs.readFileSync('wwwroot/assets/js/core/marketingPreferences.js','utf8');
 assert.match(js,/\.hidden=!state\?\.optInAvailable\|\|state.allowed/);
 const config=JSON.parse(fs.readFileSync('appsettings.Example.json','utf8'));
 assert.equal(config.Compliance.EnableMarketingOptIn,false);
});
