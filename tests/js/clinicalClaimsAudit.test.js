import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {COMPLIANCE_LOCALES} from '../../wwwroot/assets/js/core/complianceLocales.js';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
test('targeted claims have approved-for-demo replacement copy in five dictionaries',()=>{
 const copy=read('docs/compliance/medical-claim-copy.json');
 const registry=read('docs/compliance/medical-claim-register.json');
 assert.equal(registry.claims.length,40);
 for(const [lang,entries] of Object.entries(copy)){
 const dict=read('wwwroot/assets/i18n/'+lang+'.json');
 for(const [key,value] of Object.entries(entries))assert.equal(dict[key],value,lang+':'+key);
 }
});
test('retention metrics have five localized labels',()=>{for(const d of Object.values(COMPLIANCE_LOCALES)){assert.ok(d.eligible);assert.ok(d.protected);}});
test('known unsupported fallback claims no longer appear in target pages',()=>{
 const targets=['about','services/implants','services/root-canal','services/fillings','services/extractions','services/cosmetic-treatments'];
 for(const p of targets){const html=fs.readFileSync('wwwroot/pages/'+p+'.html','utf8');
 assert.doesNotMatch(html,/абсолютно безболезненно|Официальная лицензия на проведение седации|гарантия до 3 лет|который не отторгается организмом/i,p);}
});
