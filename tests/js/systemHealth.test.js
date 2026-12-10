import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {SYSTEM_HEALTH_LOCALES} from '../../wwwroot/assets/js/core/systemHealthLocales.js';
test('all system health signals and settings have five language labels',()=>{
 const source=fs.readFileSync('Services/SystemIntegrityService.cs','utf8');const codes=[...source.matchAll(/signals\.Add\(new\("([^"]+)"/g)].map(m=>m[1]);assert.equal(codes.length,14);
 assert.deepEqual(Object.keys(SYSTEM_HEALTH_LOCALES).sort(),['ar','el','en','fr','ru']);
 for(const d of Object.values(SYSTEM_HEALTH_LOCALES)){assert.deepEqual(Object.keys(d),Object.keys(SYSTEM_HEALTH_LOCALES.ru));for(const c of codes)assert.ok(d[c]?.trim());}
});
test('health page does not display fabricated metrics before authorized response',()=>{const html=fs.readFileSync('wwwroot/pages/system-health.html','utf8');const js=fs.readFileSync('wwwroot/assets/js/core/systemHealth.js','utf8');assert.match(html,/id="health-data" hidden/);assert.doesNotMatch(js,/\.innerHTML\s*=/);assert.match(js,/snapshot=null;render\(\)/);});
