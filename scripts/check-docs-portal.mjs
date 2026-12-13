import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const base=new URL(process.env.DOCS_PREVIEW_URL || 'http://127.0.0.1:8765/DentalClinic/');
const out=process.env.DOCS_SCREENSHOTS || 'portal-preview';
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const open=async route=>{
  const response=await page.goto(new URL(route,base).href,{waitUntil:'load'});
  assert(response?.ok(), 'Page unavailable: '+route);
  await page.locator('.md-content h1').waitFor();
 };
 await open('');
 assert.match(await page.locator('.md-content h1').innerText(),/DentalClinic documentation/);
 await page.locator('.md-content img').first().waitFor({state:'visible'});
 assert.equal(await page.locator('.md-content img').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
 await page.screenshot({path:out+'/home-desktop.png',animations:'disabled'});
 const search=page.locator('[data-md-component="search-query"]');
 await search.click();
 await search.fill('booking');
 const result=page.locator('.md-search-result__list a').first();
 await result.waitFor({state:'visible',timeout:30000});
 assert.ok(await result.getAttribute('href'),'Search result has no destination');
 await open('ARCHITECTURE_ATLAS/');
 assert.match(await page.locator('.md-content h1').innerText(),/Architecture Atlas/);
 // Material converts Mermaid code to a visual SVG; verify every atlas diagram.
 await page.waitForFunction(()=>document.querySelectorAll('.mermaid svg').length===7,{},{timeout:30000});
 assert.equal(await page.locator('.mermaid svg').count(),7);
 await page.screenshot({path:out+'/atlas-desktop.png',animations:'disabled'});
 const before=await page.locator('body').getAttribute('data-md-color-scheme');
 await page.locator('[data-md-component="palette"] label:visible').first().click();
 await page.waitForFunction(value=>document.body.getAttribute('data-md-color-scheme')!==value,before);
 await page.screenshot({path:out+'/atlas-dark.png',animations:'disabled'});
 await open('cookbook/booking-integrity/');
 assert.match(await page.locator('.md-content h1').innerText(),/overlapping appointments/i);
 for (const [route, heading] of [
  ['PRODUCT_TOUR/', /Interactive product tour/], ['API_RECIPES/', /API recipes/],
  ['THREAT_MODEL/', /STRIDE threat model/], ['BENCHMARKS/', /Performance and ML evidence/],
  ['PRODUCT_TOUR.ru/', /Интерактивный обзор/], ['API_RECIPES.ru/', /Практические сценарии/],
  ['THREAT_MODEL.ru/', /Модель угроз STRIDE/], ['BENCHMARKS.ru/', /Производительность и исследования/],
 ]) {
  await open(route);
  assert.match(await page.locator('.md-content h1').innerText(),heading);
 }
 await open('README.ru/');
 assert.match(await page.locator('.md-content h1').innerText(),/документац/i);
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const response=await phone.goto(base.href,{waitUntil:'load'});
 assert(response?.ok());
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
 await phone.screenshot({path:out+'/home-mobile.png',animations:'disabled'});
 console.log('Portal browser checks passed: home, images, search, 7 diagrams, theme, cookbook, eight new bilingual pages, Russian guide, mobile width.');
} finally { await browser.close(); }
