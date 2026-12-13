import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

// Public, real-browser capture only. No account login, secrets, or mocked API.
const origin='https://dental-clinic-vjux.onrender.com';
const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const root='docs/showcase';
const temp='docs/.showcase-capture';
const digest=s=>createHash('sha256').update(s).digest('hex');
const normalize=s=>s.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const routes=[
 ['home','Home','/','wwwroot/index.html'],
 ['services','Services','/pages/services.html','wwwroot/pages/services.html'],
 ['doctors','Doctors','/pages/doctors.html','wwwroot/pages/doctors.html'],
 ['contact','Contact','/pages/contact.html','wwwroot/pages/contact.html'],
 ['studio','Dental Studio','/pages/dental-studio.html','wwwroot/pages/dental-studio.html'],
 ['fillings','Fillings','/pages/services/fillings.html','wwwroot/pages/services/fillings.html'],
 ['cosmetic','Cosmetic Treatments','/pages/services/cosmetic-treatments.html','wwwroot/pages/services/cosmetic-treatments.html']
];
const assets=[
 'assets/css/pages/home-premium.css','assets/css/pages/dental-studio-layout.css',
 'assets/js/studio/studioPage.js','assets/js/core/i18n.js','assets/i18n/en.json','pages/header.html'
];
const evidence=[],frames=[],optional=[],optionalFailures=[];
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
async function parity(body,path,route){
 const expected=normalize(await readFile(path,'utf8')),actual=normalize(body);
 if(digest(expected)!==digest(actual))throw Error('Live source differs from checkout: '+route);
 evidence.push({route,path,sha256:digest(expected)});
}
async function visibleImages(page,root='body'){
 const images=page.locator(root+' img');
 await images.evaluateAll(nodes=>{for(const image of nodes){const r=image.getBoundingClientRect();if(r.width&&r.height&&r.bottom>0&&r.top<innerHeight)image.loading='eager';}});
 await page.waitForFunction(selector=>[...document.querySelectorAll(selector+' img')].every(i=>{const r=i.getBoundingClientRect();return !r.width||!r.height||r.top>=innerHeight||r.bottom<=0||(i.complete&&i.naturalWidth>0);}),root,{timeout:25000});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}
async function ready(page,route,source){
 const response=await page.goto(origin+route,{waitUntil:'domcontentloaded',timeout:90000});
 if(!response?.ok()||new URL(page.url()).origin!==origin)throw Error('Navigation failed: '+route);
 await parity(await response.text(),source,route);
 await page.locator('body > header').waitFor({state:'visible',timeout:30000});
 await page.evaluate(async()=>{
  const i18n=await import('/assets/js/core/i18n.js');
  await i18n.ready;await i18n.setLang('en');
  await document.fonts.ready;
  await Promise.allSettled([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.width>0;}).map(i=>i.decode()));
 });
 await page.waitForFunction(()=>document.documentElement.lang==='en');
 // Wait for the asynchronously installed privacy stylesheet and choose the
 // site's normal essential-only preference as a visitor would.
 const consent=page.locator('#dc-privacy-banner');
 await consent.waitFor({state:'attached',timeout:30000});
 await page.waitForFunction(()=>{const skip=document.querySelector('.dc-skip');return skip&&getComputedStyle(skip).position==='fixed';},null,{timeout:30000});
 if(await consent.isVisible()){
  await consent.locator('[data-choice="essential"]').click();
  await consent.waitFor({state:'hidden'});
 }
 await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
 await visibleImages(page);
 // Wait for CSS/JS and public requests; do not hide banners or change the page.
 await page.waitForLoadState('load',{timeout:30000}).catch(()=>{});
 if(route.endsWith('dental-studio.html'))await page.locator('.studio-cover').last().waitFor({state:'attached'});
 const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>{const r=i.getBoundingClientRect();return r.width>0&&r.height>0&&r.top<innerHeight&&r.bottom>0&&i.complete&&!i.naturalWidth;}).map(i=>i.getAttribute('src')));
 if(broken.length)throw Error('Broken visible image: '+route+' '+broken.join(', '));
 if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2))throw Error('Horizontal overflow: '+route);
}
async function jpeg(page,file){const bytes=await page.screenshot({path:join(temp,file),type:'jpeg',quality:78,animations:'disabled'});return bytes.toString('base64');}
function showcaseSVG(){
 const n=frames.length,period=n*5;
 const style=frames.map((f,i)=>{
  const from=i/n*100,to=(i+1)/n*100;
  // Discrete animation: each complete frame stays visible for five seconds.
  return '@keyframes frame'+i+'{0%{opacity:'+(i===0?1:0)+'}'+(from>0?from+'%{opacity:1}':'')+(to<100?to+'%{opacity:0}':'')+'100%{opacity:'+(i===0?1:0)+'}} .frame'+i+'{animation:frame'+i+' '+period+'s steps(1,end) infinite;}';
 }).join('\n');
 const groups=frames.map((f,i)=>'<g class="shot frame'+i+'" opacity="'+(i===0?'1':'0')+'"><image href="data:image/jpeg;base64,'+f.desktop+'" x="32" y="106" width="926" height="579" preserveAspectRatio="xMidYMid meet"/><image href="data:image/jpeg;base64,'+f.mobile+'" x="984" y="154" width="252" height="545" preserveAspectRatio="xMidYMid meet"/><text x="34" y="727" font-size="27" font-weight="600" fill="#eaf9f4">'+esc(f.title)+'</text><text x="34" y="754" font-size="14" fill="#8fb9ad">LIVE BROWSER CAPTURE · ENGLISH · DESKTOP + MOBILE</text>'+frames.map((_,j)=>'<rect x="'+(34+j*(926/n))+'" y="775" width="'+(926/n-8)+'" height="4" rx="2" fill="'+(j===i?'#ddbb86':'#285346')+'"/>').join('')+'</g>').join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="808" viewBox="0 0 1280 808" font-family="Arial,sans-serif"><title>DentalClinic live English desktop and mobile showcase</title><style>'+style+' @media(prefers-reduced-motion:reduce){.shot{animation:none!important}}</style><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#092b25"/><stop offset="1" stop-color="#061713"/></linearGradient></defs><rect x="1" y="1" width="1278" height="806" rx="22" fill="url(#bg)" stroke="#376859"/><text x="34" y="35" font-size="15" font-weight="600" letter-spacing="3" fill="#dfbc86">DENTALCLINIC / PRODUCT SHOWCASE</text><rect x="24" y="64" width="942" height="632" rx="14" fill="#112d27" stroke="#416c60"/><circle cx="45" cy="85" r="5" fill="#e77972"/><circle cx="62" cy="85" r="5" fill="#e9c16d"/><circle cx="79" cy="85" r="5" fill="#77c997"/><rect x="252" y="73" width="480" height="24" rx="12" fill="#071d18" stroke="#2e5b4b"/><text x="492" y="89" text-anchor="middle" font-size="12" fill="#c6dfd5">dental-clinic-vjux.onrender.com</text><rect x="974" y="126" width="272" height="585" rx="26" fill="#0b211c" stroke="#59877a"/><rect x="1074" y="137" width="72" height="5" rx="2" fill="#33584d"/>'+groups+'<text x="1110" y="747" text-anchor="middle" font-size="13" fill="#dfbc86">RESPONSIVE</text></svg>';
}
let browser;
try{
 await rm(temp,{recursive:true,force:true});await mkdir(temp,{recursive:true});
 browser=await chromium.launch();
 const desk=await browser.newContext({viewport:{width:1280,height:800},deviceScaleFactor:1,locale:'en-US',reducedMotion:'reduce'});
 const phone=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'en-US',reducedMotion:'reduce'});
 for(const context of [desk,phone])await context.addInitScript(()=>localStorage.setItem('site_lang','en'));
 const d=await desk.newPage(),m=await phone.newPage();
 for(const path of assets){const r=await desk.request.get(origin+'/'+path,{timeout:90000});if(!r.ok())throw Error('Asset unavailable: '+path);await parity(await r.text(),'wwwroot/'+path,'/'+path);}
 for(const [id,title,route,source] of routes){
  await ready(d,route,source);const desktop=await jpeg(d,id+'-desktop.jpg');
  await ready(m,route,source);const mobile=await jpeg(m,id+'-mobile.jpg');
  frames.push({id,title,desktop,mobile});
 }
 // Extra actual viewport pair showing the complete Studio module gallery.
 await ready(d,routes[4][2],routes[4][3]);await ready(m,routes[4][2],routes[4][3]);
 for(const page of [d,m]){await page.locator('#studio-modules-title').evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));await visibleImages(page);}
 frames.push({id:'studio-gallery',title:'Dental Studio modules',desktop:await jpeg(d,'studio-gallery-desktop.jpg'),mobile:await jpeg(m,'studio-gallery-mobile.jpg')});
 // Capture actual Studio workspaces when they render. Optional failures are
 // recorded, not replaced with mockups or false canvas screenshots.
 await ready(d,routes[4][2],routes[4][3]);
 for(const id of ['anatomy','passport','twin','analytics','vision']){
  try{
   await d.locator('[data-open-panel="'+id+'"]').click({timeout:15000});
   const dialog=d.locator('#studio-detail-dialog');await dialog.waitFor({state:'visible',timeout:15000});
   if(id==='anatomy')await dialog.locator('#studio-model-host[data-model-state="ready"] canvas').waitFor({state:'visible',timeout:25000});
   if(id==='twin')await dialog.locator('#twin-webgl[data-state="ready"] canvas').waitFor({state:'visible',timeout:25000});
   await visibleImages(d,'#studio-detail-dialog');
   await dialog.screenshot({path:join(temp,'studio-'+id+'.jpg'),type:'jpeg',quality:85,animations:'disabled'});
   optional.push(id);
   if(id==='vision'){
    await dialog.locator('[data-vision-mode="experiment"]').click();
    await dialog.locator('#studio-vision-experiment').waitFor({state:'visible'});
    await visibleImages(d,'#studio-detail-dialog');
    await dialog.screenshot({path:join(temp,'studio-vision-experiment.jpg'),type:'jpeg',quality:85,animations:'disabled'});
    optional.push('vision-experiment');
   }
  }catch(e){optionalFailures.push({id,error:String(e).slice(0,200)});}
  finally{if(await d.locator('#studio-detail-dialog').isVisible())await d.locator('#studio-dialog-close').click();}
 }
 // Only replace the visible showcase after all required browser captures pass.
 await writeFile(join(temp,'showcase.svg'),showcaseSVG());
 await writeFile(join(temp,'manifest.json'),JSON.stringify({capturedAt:new Date().toISOString(),origin,checkoutRevision:revision,verification:'Exact normalized source parity for the listed public HTML and selected static files; not whole deployed backend identity.',language:'en',consent:'Essential only, selected via normal interface',desktop:[1280,800],mobile:[390,844],screens:frames.map(({id,title})=>({id,title})),optional,optionalFailures,evidence},null,2));
 await mkdir(root,{recursive:true});
 for(const name of ['showcase.svg','manifest.json',...frames.flatMap(f=>[f.id+'-desktop.jpg',f.id+'-mobile.jpg']),...optional.map(id=>'studio-'+id+'.jpg')])await writeFile(join(root,name),await readFile(join(temp,name)));
 const blocks=[
  ['README.md','showcase','![DentalClinic — live desktop/mobile showcase](docs/showcase/showcase.svg)\n\n*English browser captures of the live application. Source parity and capture time are recorded in the [manifest](docs/showcase/manifest.json).*\n\n[Individual screens](docs/CASE_STUDY.md#product-showcase) · [Live demo]('+origin+'/)'],
  ['README.ru.md','showcase','![DentalClinic — актуальная английская витрина](docs/showcase/showcase.svg)\n\n*Реальные браузерные кадры сайта. Время и проверка соответствия исходников — в [манифесте](docs/showcase/manifest.json).*\n\n[Отдельные экраны](docs/CASE_STUDY.md#product-showcase) · [Демо]('+origin+'/)'],
  ['docs/CASE_STUDY.md','case-showcase','![DentalClinic live showcase](showcase/showcase.svg)\n\n*Actual public English browser captures; see [capture manifest](showcase/manifest.json) for provenance.*\n\n'+frames.map(f=>'### '+f.title+'\n\n| Desktop | Mobile |\n|---|---|\n| !['+f.title+'](showcase/'+f.id+'-desktop.jpg) | !['+f.title+' mobile](showcase/'+f.id+'-mobile.jpg) |').join('\n\n')+(optional.length?'\n\n### Studio workspaces\n\n'+optional.map(id=>'!['+id+'](showcase/studio-'+id+'.jpg)').join('\n\n'):'')]
 ];
 for(const [path,key,content] of blocks){
  const before=await readFile(path,'utf8'),start='<!-- '+key+':start -->',end='<!-- '+key+':end -->';
  const i=before.indexOf(start),j=before.indexOf(end);
  if(i<0||j<i)throw Error('Missing showcase markers: '+path);
  await writeFile(path,before.slice(0,i)+start+'\n'+content+'\n'+end+before.slice(j+end.length));
 }
 console.log('Captured '+frames.length*2+' live public screens and '+optional.length+' Studio workspaces.');
}finally{await browser?.close();await rm(temp,{recursive:true,force:true});}
