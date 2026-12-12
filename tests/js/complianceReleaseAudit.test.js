import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const read=p=>fs.readFileSync(p,'utf8');
const json=p=>JSON.parse(read(p));
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);
const html=files('wwwroot').filter(p=>p.endsWith('.html'));
test('public assets have a provenance record matching actual content',()=>{
 const assets=files('wwwroot').filter(p=>/\.(glb|gltf|woff2?|ttf|otf|jpg|jpeg|png|webp|svg|avif|gif|ico|mp4|webm|mp3|wav)$/i.test(p));
 const register=json('docs/compliance/asset-register.json').assets;
 assert.deepEqual(register.map(a=>a.path).sort(),assets.sort());
 for(const a of register){const b=fs.readFileSync(a.path);const sha=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.equal(sha,a.gitBlobSha,a.path);assert.ok(['unverified','verified','restricted'].includes(a.status));if(a.status==='verified')for(const k of ['source','license','evidence','reviewer'])assert.ok(a[k],a.path+' '+k);}
});
test('public HTML images declare alt and pages have a main landmark',()=>{
 for(const p of html){const c=read(p);for(const [tag] of c.matchAll(/<img\b[^>]*>/gi))assert.match(tag,/\balt\s*=/i,p);
 if(!p.endsWith('/header.html'))assert.equal([...c.matchAll(/<main\b/gi)].length,1,p);}
});
test('new remote HTML scripts/styles are not silently introduced',()=>{
 const allowed=new Set(json('docs/compliance/third-party-register.json').allowedHtmlRemoteResources);
 for(const p of html)for(const [tag] of read(p).matchAll(/<(?:script|link)\b[^>]*>/gi)){
 if(tag.toLowerCase().startsWith('<link')&&!/rel=["'](?:stylesheet|preload|modulepreload|preconnect|dns-prefetch)["']/i.test(tag))continue;
 const url=tag.match(/\b(?:src|href)=["']((?:https?:)?\/\/[^"']+)["']/i)?.[1];if(url)assert.ok(allowed.has(url),p+' '+url);
 }
});
test('all eight price pages and catalogue retain accessible collapsible pricing disclosures',()=>{
 for(const p of ["wwwroot/pages/services/bridges.html","wwwroot/pages/services/cosmetic-treatments.html","wwwroot/pages/services/crowns.html","wwwroot/pages/services/extractions.html","wwwroot/pages/services/fillings.html","wwwroot/pages/services/implants.html","wwwroot/pages/services/prosthetics.html","wwwroot/pages/services/root-canal.html","wwwroot/pages/services.html"]){const markup=read(p);assert.match(markup,/<details class="dc-price-disclosure">/,p);assert.match(markup,/data-i18n="compliance_price_short"/,p);assert.match(markup,/data-i18n="compliance_price_notice"/,p);assert.match(markup,/href="\/pages\/legal.html#refunds"/,p);}
});

import {readPublicPrice} from '../../wwwroot/assets/js/managers/public/priceValue.js';
import {formatStartingPrice} from '../../wwwroot/assets/js/managers/public/servicePriceSummary.js';
import {formatDetailServicePriceParts} from '../../wwwroot/assets/js/managers/public/serviceDetailPricing.js';
test('unknown amounts never become zero and invalid upper bounds are rejected',()=>{
 for(const v of [null,undefined,'',' ',false,true,{},[],NaN,Infinity,-1,'abc']){assert.equal(readPublicPrice(v),null);assert.equal(formatStartingPrice(v),'');assert.equal(formatDetailServicePriceParts({priceFrom:v}),null);}
 assert.equal(readPublicPrice(0),0);assert.equal(readPublicPrice('1250.50'),1250.5);assert.equal(formatDetailServicePriceParts({priceFrom:10,priceTo:false}),null);
});
test('all five locales translate pricing disclosures',()=>{
 for(const l of ['ru','en','fr','el','ar']){const d=json('wwwroot/assets/i18n/'+l+'.json');for(const k of ["compliance_price_title","compliance_price_short","compliance_price_notice","compliance_price_terms","compliance_price_missing"])assert.ok(d[k]?.trim(),l+' '+k);}
});
