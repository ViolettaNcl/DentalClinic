// Fixed, read-only public smoke. Never log response bodies or follow redirects.
import { setTimeout as sleep } from 'node:timers/promises';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { expectedRevision, checkOnce, verifyDeployment } from './check-deployment-revision.mjs';

const HTTPS='https://dental-clinic-vjux.onrender.com';
const HTTP='http://dental-clinic-vjux.onrender.com';
const MAX_BYTES=2*1024*1024;
export const PAGES=Object.freeze(['/','/pages/about.html','/pages/contact.html','/pages/doctors.html','/pages/services.html',
  '/pages/patient-dashboard.html','/pages/admin-dashboard.html','/pages/services/bridges.html','/pages/services/cosmetic-treatments.html',
  '/pages/services/crowns.html','/pages/services/extractions.html','/pages/services/fillings.html','/pages/services/implants.html',
  '/pages/services/root-canal.html']);
export const API=Object.freeze(['/api/service','/api/doctor']);
export function isHealthy(data){
  return data?.status==='Healthy' && Array.isArray(data.checks) &&
    data.checks.some(c=>c?.name==='db'&&c.status==='Healthy');
}
export function htmlValid(headers,body,path){
  return headers.get('content-type')?.toLowerCase().startsWith('text/html')===true &&
    /<html\b/i.test(body) &&
    headers.get('x-content-type-options')?.trim().toLowerCase()==='nosniff' &&
    headers.get('x-frame-options')?.trim().toLowerCase()==='sameorigin' &&
    headers.get('referrer-policy')?.trim().toLowerCase()==='strict-origin-when-cross-origin' &&
    (path!=='/' || body.includes(HTTPS+'/'));
}
export function validCatalogue(data,path){
  return Array.isArray(data)&&data.every(item=>item&&typeof item==='object'&&!Array.isArray(item)&&
    Number.isInteger(item.id)&&item.id>0&&typeof item[path==='/api/service'?'name':'fullName']==='string');
}
export function validRedirect(status,location){
  if(![301,302,307,308].includes(status)||!location)return false;
  try {
    const target=new URL(location,HTTP+'/');
    return target.origin===HTTPS && !target.username && !target.password;
  } catch{return false;}
}
function parseJson(body){try{return JSON.parse(body);}catch{return null;}}
async function readBody(response,max=MAX_BYTES){
  if(!response.body)return '';
  const reader=response.body.getReader();
  let bytes=0; const chunks=[];
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      bytes+=value.byteLength;
      if(bytes>max){await reader.cancel();return null;}
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks).toString('utf8');
  } finally {reader.releaseLock();}
}
async function requestPublic(url,method,request){
  try{
    const response=await request(url,{method,redirect:'manual',cache:'no-store',
      headers:{Accept:'*/*','Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
    const result={status:response.status,headers:response.headers,body:null};
    if(method==='GET'&&response.status===200)result.body=await readBody(response);
    else await response.body?.cancel();
    return result;
  }catch{return {status:null,headers:new Headers(),body:null};}
}
const jsonResponse=r=>r.status===200&&r.headers.get('content-type')?.toLowerCase().startsWith('application/json')&&r.body!==null;
export async function runProductionSmoke({expected=null,request=fetch,wait=sleep,log=console.log}={}){
  const revision=expected===null?null:expectedRevision(expected);
  const startedAt=new Date().toISOString();
  const checks=[];
  const record=(name,ok,details={})=>{
    const row={name,passed:ok,...details};
    checks.push(row); log(JSON.stringify(row)); return ok;
  };
  const report=completed=>({schemaVersion:1,scope:revision?'exact-revision public smoke':'availability-only public smoke',
    expectedRevision:revision,startedAt,finishedAt:new Date().toISOString(),completed,checks});
  if(revision){
    const pre=await verifyDeployment(revision,{check:sha=>checkOnce(sha,request),wait,log});
    if(!record('revision_before',pre.matched,{attempts:pre.attempts}))return report(false);
  }
  let healthy=false;
  for(let attempt=1;attempt<=16;attempt++){
    const r=await requestPublic(HTTPS+'/health','GET',request);
    healthy=Boolean(jsonResponse(r)&&isHealthy(parseJson(r.body)));
    log(JSON.stringify({name:'health_attempt',attempt,status:r.status,passed:healthy}));
    if(healthy||attempt===16){
      record('health',healthy,{attempts:attempt,status:r.status});break;
    }
    await wait(15000);
  }
  if(!healthy)return report(false);
  for(const path of PAGES){
    const r=await requestPublic(HTTPS+path,'GET',request);
    if(!record('page',r.status===200&&r.body!==null&&htmlValid(r.headers,r.body,path),{path,status:r.status}))return report(false);
  }
  for(const path of API){
    const r=await requestPublic(HTTPS+path,'GET',request);
    if(!record('catalogue',Boolean(jsonResponse(r)&&validCatalogue(parseJson(r.body),path)),{path,status:r.status}))return report(false);
  }
  const redirect=await requestPublic(HTTP+'/','HEAD',request);
  if(!record('https_redirect',validRedirect(redirect.status,redirect.headers.get('location')),{status:redirect.status}))return report(false);
  if(revision){
    const result=await checkOnce(revision,request);
    if(!record('revision_after',result.state==='matched'&&result.observed===revision,{state:result.state,observed:result.observed??null}))return report(false);
  }
  return report(true);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const mode=process.env.REQUIRE_DEPLOYED_REVISION;
    if(!['true','false'].includes(mode))throw Error('Explicit smoke mode is required');
    const report=await runProductionSmoke({expected:mode==='true'?expectedRevision(process.env.GITHUB_SHA):null});
    writeFileSync('production-smoke-evidence.json',JSON.stringify(report,null,2)+'\n');
    if(!report.completed)process.exitCode=1;
  }catch(error){console.error(error.message);process.exitCode=1;}
}
