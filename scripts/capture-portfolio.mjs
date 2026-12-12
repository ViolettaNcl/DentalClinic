// Explicit, read-only capture of public pages. No authentication or personal data.
import {chromium} from '@playwright/test';
import {mkdir, writeFile, rename, rm, mkdtemp, access} from 'node:fs/promises';
import {resolve, join} from 'node:path';
import {execFileSync} from 'node:child_process';
const base=new URL(process.env.BASE_URL||'https://dental-clinic-vjux.onrender.com');
if(!['http:','https:'].includes(base.protocol)||base.username||base.password)throw Error('Use an HTTP(S) base URL without credentials');
const revision=process.env.VERIFIED_DEPLOYED_SHA;
if(!revision||!/^[a-f0-9]{40}$/i.test(revision))throw Error('Set VERIFIED_DEPLOYED_SHA after independently checking the served deployment revision');
const localSha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const root=resolve('docs/screenshots/current');
const output=join(root,revision.slice(0,12));
await mkdir(root,{recursive:true});
if(await access(output).then(()=>true,()=>false))throw Error('Capture already exists');
const temp=await mkdtemp(join(root,'.partial-'));
let browser;
const records=[];
const pages=[
 ['home','/'],['services','/pages/services.html'],['doctors','/pages/doctors.html'],
 ['about','/pages/about.html'],['contact','/pages/contact.html'],['fillings','/pages/services/fillings.html'],
 ['cosmetic','/pages/services/cosmetic-treatments.html'],['studio','/pages/dental-studio.html']
];
async function capture(page,name,route,viewport){
 const file=name+'.png';
 const broken=await page.locator('img').evaluateAll(imgs=>imgs.filter(i=>i.getBoundingClientRect().width>0&&i.getBoundingClientRect().height>0&&i.complete&&!i.naturalWidth).map(i=>i.getAttribute('src')));
 if(broken.length)throw Error('Broken visible images: '+broken.join(', '));
 await page.screenshot({path:join(temp,file),fullPage:true,animations:'disabled'});
 records.push({file,route,viewport});
}
try{
 browser=await chromium.launch();
 for(const [suffix,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}]]){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,locale:'en-US',reducedMotion:'reduce'});
  const page=await context.newPage();
  for(const [name,route] of pages){
   if(suffix==='mobile'&&!['home','services','studio','fillings'].includes(name))continue;
   const response=await page.goto(new URL(route,base).href,{waitUntil:'domcontentloaded',timeout:90000});
   if(!response?.ok()||new URL(page.url()).origin!==base.origin)throw Error('Navigation failed: '+route);
   await page.locator('body').waitFor();
   await page.evaluate(async()=>{await document.fonts.ready;for(const image of document.images)image.loading='eager';await Promise.allSettled([...document.images].map(i=>i.decode()));});
   if(name==='studio')await page.locator('.studio-cover').last().waitFor({state:'visible'});
   await capture(page,name+'-'+suffix,route,viewport);
   if(name==='studio'&&suffix==='desktop'){
    for(const id of ['anatomy','passport','twin','analytics','vision']){
     await page.locator('[data-open-panel="'+id+'"]').click();
     const dialog=page.locator('#studio-detail-dialog');
     await dialog.waitFor({state:'visible'});
     if(id==='anatomy')await dialog.locator('#studio-model-host canvas').waitFor({state:'visible',timeout:30000});
     if(id==='twin')await dialog.locator('#twin-webgl canvas').waitFor({state:'visible',timeout:30000});
     await dialog.screenshot({path:join(temp,'studio-'+id+'.png'),animations:'disabled'});
     records.push({file:'studio-'+id+'.png',route,viewport,workspace:id});
     await page.locator('#studio-dialog-close').click();
     await dialog.waitFor({state:'hidden'});
    }
   }
  }
  await context.close();
 }
 await writeFile(join(temp,'manifest.json'),JSON.stringify({capturedAt:new Date().toISOString(),base:base.origin,operatorVerifiedRevision:revision,localScriptRevision:localSha,records},null,2));
 await rename(temp,output);
 console.log('Captured '+records.length+' screens at '+output);
}catch(error){await rm(temp,{recursive:true,force:true});throw error;}
finally{await browser?.close();}
