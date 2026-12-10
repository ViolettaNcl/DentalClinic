import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('all homepage links and existing local media resolve',()=>{
 const html=fs.readFileSync('wwwroot/index.html','utf8');for(const m of html.matchAll(/(?:href|src)="(\/(?:pages|assets)\/[^"#]+)(?:#[^"]*)?"/g))assert.ok(fs.existsSync('wwwroot'+m[1]),m[1]);
 for(const lang of ['en','ru','fr','el','ar']){const d=JSON.parse(fs.readFileSync('wwwroot/assets/i18n/'+lang+'.json','utf8'));for(const m of html.matchAll(/data-i18n="(ph_[^"]+)"/g))assert.ok(d[m[1]],lang+':'+m[1]);}
 assert.match(html,/id="stat-rating-value">—</);assert.doesNotMatch(html,/150\+/);
});
