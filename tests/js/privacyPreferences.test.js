import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readPreferences, savePreferences, validPreferences, KEY, VERSION, MAX_AGE } from '../../wwwroot/assets/js/core/privacyPreferences.js';
const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k,v) => m.set(k,v) }; };
test('optional maps default to denied for absent or invalid storage', () => {
 const s=memory(); assert.equal(readPreferences(s,100),null);
 s.setItem(KEY,'invalid'); assert.equal(readPreferences(s,100),null);
 s.setItem(KEY,JSON.stringify({version:'old',maps:true,at:99})); assert.equal(readPreferences(s,100),null);
});
test('allow and reject have equal persistence and expiry', () => {
 const s=memory(); savePreferences(s,true,100); assert.equal(readPreferences(s,101).maps,true);
 savePreferences(s,false,102); assert.deepEqual(readPreferences(s,103),{version:VERSION,maps:false,at:102});
 assert.equal(readPreferences(s,102+MAX_AGE),null);
});
test('unavailable storage is fail closed', () => {
 const s={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(readPreferences(s),null); assert.equal(savePreferences(s,false).maps,false);
});

test('expired and future-dated in-memory decisions never grant permission',()=>{
 assert.equal(validPreferences({version:VERSION,maps:true,at:1},1+MAX_AGE),null);
 assert.equal(validPreferences({version:VERSION,maps:true,at:10},9),null);
 assert.equal(validPreferences({version:VERSION,maps:true,at:10},11).maps,true);
});
