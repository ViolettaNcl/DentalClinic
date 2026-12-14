import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const base=new URL(process.env.DOCS_PREVIEW_URL || 'http://127.0.0.1:8765/DentalClinic/');
const out=process.env.DOCS_SCREENSHOTS || 'portal-preview';
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
try {
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 page.on('pageerror',error=>console.error('Portal browser error:',error.message));
 page.on('console',message=>{if(message.type()==='error')console.error('Portal console:',message.text());});
 const external=[];
 page.on('request',request=>{if(/^https?:/.test(request.url())&&new URL(request.url()).origin!==base.origin)external.push(request.url());});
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
 const verifySearch=async (target,query,name,mobile=false)=>{
  const search=target.locator('[data-md-component="search-query"]');
  const meta=target.locator('.md-search-result__meta');
  try{
   if(mobile) await target.locator('header label.md-header__button[for="__search"]').click();
   else await search.click();
   // Material initializes Lunr in a worker. Typing before its ready message
   // races the first index build and may leave the results empty.
   await target.waitForFunction(()=>document.querySelector('.md-search-result__meta')?.textContent.trim()==='Type to start searching',null,{timeout:45000});
   // fill emits input but not keyup, exercising the paste/IME compatibility bridge.
   await search.fill(query);
   assert.equal(await search.inputValue(),query);
   const result=target.locator('.md-search-result__list a').first();
   await result.waitFor({state:'visible',timeout:30000});
   const href=await result.getAttribute('href');
   assert.ok(href,'Search result has no destination');
   const destination=new URL(href,target.url());
   assert.equal(destination.origin,base.origin);
   assert.ok(destination.pathname.startsWith(base.pathname),'Result points outside the handbook');
   await result.click();
   await target.waitForURL(url=>url.pathname===destination.pathname,{timeout:30000});
   await target.locator('.md-content h1').waitFor({state:'visible'});
  }catch(error){
   console.error('Search diagnostics:',{query,meta:await meta.textContent().catch(()=>null),value:await search.inputValue().catch(()=>null),url:target.url()});
   await target.screenshot({path:out+'/search-'+name+'-failure.png',animations:'disabled'});
   throw error;
  }
 };
 await verifySearch(page,'booking','desktop');
 await open('ARCHITECTURE_ATLAS/');
 assert.match(await page.locator('.md-content h1').innerText(),/Architecture Atlas/);
 // The local Mermaid renderer must produce every atlas SVG without a CDN.
 try{
  await page.waitForFunction(()=>document.querySelectorAll('.dc-mermaid[data-rendered] svg').length===7,null,{timeout:45000});
 }catch(error){
  console.error('Diagram diagnostics:',await page.locator('.dc-mermaid-source').evaluateAll(nodes=>nodes.map(n=>({error:n.dataset.diagramError||null,source:n.textContent.slice(0,120)}))));
  await page.screenshot({path:out+'/atlas-failure.png',animations:'disabled'});
  throw error;
 }
 assert.equal(await page.locator('.dc-mermaid[data-rendered] svg').count(),7);
 assert.equal(await page.locator('[data-diagram-error]').count(),0);
 const allowedMetadata=new Set([
  'https://api.github.com/repos/ViolettaNcl/DentalClinic/releases/latest',
  'https://api.github.com/repos/ViolettaNcl/DentalClinic',
 ]);
 const checkExternal=()=>assert.deepEqual(external.filter(url=>!allowedMetadata.has(url)),[],'Portal loaded unexpected external resources');
 checkExternal();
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
  ['RESEARCH_LAB/', /Research Lab/], ['RESEARCH_LAB.ru/', /Research Lab/],
  ['LOCAL_BROWSER_REGRESSION/', /Local browser regression/], ['LOCAL_BROWSER_REGRESSION.ru/', /Лаборатория локальной браузерной регрессии/],
  ['COMMUNITY_HUB/', /Community hub/], ['COMMUNITY_HUB.ru/', /Центр сообщества/],
  ['RELEASE_CENTER/', /Release Center/], ['RELEASE_CENTER.ru/', /Release Center/],
  ['SQL_SERVER_LAB/', /SQL Server Integration Lab/], ['SQL_SERVER_LAB.ru/', /SQL Server Integration Lab/],
  ['AUTHENTICATED_BROWSER_LAB/', /Authenticated browser lab/], ['AUTHENTICATED_BROWSER_LAB.ru/', /Лаборатория авторизованного браузера/],
  ['RECOVERY_LAB/', /Backup & Recovery Lab/], ['RECOVERY_LAB.ru/', /Backup & Recovery Lab/],
  ['DEPENDENCY_SECURITY/', /Dependency security/], ['CONCURRENT_LOAD_LAB/', /Concurrent API load lab/], ['DEPLOYMENT_REVISION/', /Deployment revision/],
  ['PRODUCT_TOUR.ru/', /Интерактивный обзор/], ['API_RECIPES.ru/', /Практические сценарии/],
  ['THREAT_MODEL.ru/', /Модель угроз STRIDE/], ['BENCHMARKS.ru/', /Производительность и исследования/],
 ]) {
  await open(route);
  assert.match(await page.locator('.md-content h1').innerText(),heading);
  if(route.startsWith('RESEARCH_LAB')){
   const graph=page.locator('.md-content img[src$="vision-noise.svg"]');
   await graph.waitFor({state:'visible'});
   await page.waitForFunction(()=>{const img=document.querySelector('.md-content img[src$="vision-noise.svg"]');return img?.complete&&img.naturalWidth>0;});
  }
  if(route.startsWith('THREAT_MODEL')||route.startsWith('RELEASE_CENTER')||route.startsWith('SQL_SERVER_LAB')||route.startsWith('AUTHENTICATED_BROWSER_LAB')||route.startsWith('RECOVERY_LAB')){
   await page.locator('.dc-mermaid[data-rendered] svg').waitFor({state:'visible',timeout:45000});
   assert.equal(await page.locator('[data-diagram-error]').count(),0);
  }
 }
 await open('README.ru/');
 assert.match(await page.locator('.md-content h1').innerText(),/документац/i);
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 phone.on('request',request=>{if(/^https?:/.test(request.url())&&new URL(request.url()).origin!==base.origin)external.push(request.url());});
 const response=await phone.goto(base.href,{waitUntil:'load'});
 assert(response?.ok());
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
 await phone.screenshot({path:out+'/home-mobile.png',animations:'disabled'});
 await verifySearch(phone,'архитектурный атлас','mobile',true);
 checkExternal();
 console.log('Portal browser checks passed: home, images, search, 7 diagrams, theme, cookbook, twenty-five guide pages, Russian guide, mobile width.');
} finally { await browser.close(); }
