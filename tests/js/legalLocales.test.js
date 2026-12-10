import test from 'node:test';
import assert from 'node:assert/strict';
import {LEGAL_LOCALES,LEGAL_SECTIONS,legalLocale} from '../../wwwroot/assets/js/core/legalLocales.js';
test('all five legal locales have complete matching copy and paragraphs',()=>{
 assert.deepEqual(Object.keys(LEGAL_LOCALES).sort(),['ar','el','en','fr','ru']);
 const keys=Object.keys(LEGAL_LOCALES.ru).sort();
 for(const [lang,d] of Object.entries(LEGAL_LOCALES)){
  assert.deepEqual(Object.keys(d).sort(),keys,lang);
  for(const key of keys.filter(k=>k!=='sections')) assert.ok(typeof d[key]==='string'&&d[key].trim(),lang+':'+key);
  for(const section of LEGAL_SECTIONS){assert.equal(d.sections[section].length,LEGAL_LOCALES.ru.sections[section].length);assert.ok(d.sections[section].every(x=>x.trim()));}
 }
 assert.equal(legalLocale('invalid'),LEGAL_LOCALES.ru);
});
