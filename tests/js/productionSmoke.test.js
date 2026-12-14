import test from 'node:test';
import assert from 'node:assert/strict';
import {PAGES,API,runProductionSmoke,isHealthy,validCatalogue,validRedirect} from '../../scripts/check-production-smoke.mjs';
const origin='https://dental-clinic-vjux.onrender.com';
const sha='a'.repeat(40), other='b'.repeat(40);
const json=(value,headers={})=>new Response(JSON.stringify(value),{headers:{'content-type':'application/json',...headers}});
const html=(headers={})=>new Response('<html><head><link rel="canonical" href="'+origin+'/"></head></html>',{headers:{
  'content-type':'text/html','x-content-type-options':'nosniff','x-frame-options':'SAMEORIGIN',
  'referrer-policy':'strict-origin-when-cross-origin',...headers}});
function fixture(overrides={}){
  const calls=[], logs=[], waits=[];
  let revisionCalls=0, healthCalls=0;
  const request=async(url,options)=>{
    calls.push({url,method:options.method,redirect:options.redirect});
    assert.equal(options.redirect,'manual');
    assert.equal(options.cache,'no-store');
    if(url===origin+'/health/revision'){
      revisionCalls++;
      return overrides.revision?.(revisionCalls)??json({revision:sha},{'cache-control':'no-store'});
    }
    if(url===origin+'/health'){
      healthCalls++;
      return overrides.health?.(healthCalls)??json({status:'Healthy',checks:[{name:'db',status:'Healthy'}]});
    }
    if(url==='http://dental-clinic-vjux.onrender.com/'){
      assert.equal(options.method,'HEAD');
      return overrides.redirect??new Response(null,{status:301,headers:{location:origin+'/'}});
    }
    const path=new URL(url).pathname;
    assert.equal(new URL(url).origin,origin);
    assert.equal(options.method,'GET');
    if(PAGES.includes(path))return overrides.page?.(path)??html();
    if(API.includes(path))return overrides.api?.(path)??json([{id:1,[path==='/api/service'?'name':'fullName']:'demo'}]);
    assert.fail('Unexpected URL '+url);
  };
  return {calls,logs,waits,run:expected=>runProductionSmoke({expected,request,wait:async ms=>waits.push(ms),log:row=>logs.push(row)})};
}
test('exact-revision smoke verifies two matching responses before all checks and one strict response after',async()=>{
  const f=fixture();
  const report=await f.run(sha);
  assert.equal(report.completed,true);
  assert.equal(report.expectedRevision,sha);
  assert.equal(report.scope,'exact-revision public smoke');
  assert.deepEqual(f.calls.map(x=>x.url),[origin+'/health/revision',origin+'/health/revision',origin+'/health',
    ...PAGES.map(p=>origin+p),...API.map(p=>origin+p),'http://dental-clinic-vjux.onrender.com/',origin+'/health/revision']);
  assert.equal(report.checks.length,20);
  assert.equal(report.checks[0].name,'revision_before');
  assert.equal(report.checks.at(-1).name,'revision_after');
});
test('availability-only schedule does not claim or query a revision',async()=>{
  const f=fixture();const report=await f.run(null);
  assert.equal(report.completed,true);
  assert.equal(report.expectedRevision,null);
  assert.equal(report.scope,'availability-only public smoke');
  assert.equal(f.calls.some(x=>x.url.endsWith('/health/revision')),false);
});
test('stale revision prevents any page or database probe',async()=>{
  const f=fixture({revision:()=>json({revision:other},{'cache-control':'no-store'})});
  const report=await f.run(sha);
  assert.equal(report.completed,false);
  assert.equal(f.calls.length,20);
  assert.ok(f.calls.every(x=>x.url.endsWith('/health/revision')));
  assert.equal(report.checks[0].passed,false);
});
test('revision drift after smoke fails immediately instead of polling until it matches again',async()=>{
  const f=fixture({revision:n=>json({revision:n>2?other:sha},{'cache-control':'no-store'})});
  const report=await f.run(sha);
  assert.equal(report.completed,false);
  assert.deepEqual(report.checks.at(-1),{name:'revision_after',passed:false,state:'mismatch',observed:other});
  assert.equal(f.calls.filter(x=>x.url.endsWith('/health/revision')).length,3);
});
test('health retry requires both overall and database health',async()=>{
  const f=fixture({health:n=>n===1?json({status:'Healthy',checks:[{name:'db',status:'Unhealthy'}]}):null});
  const report=await f.run(null);
  assert.equal(report.completed,true);
  assert.equal(report.checks[0].attempts,2);
  assert.deepEqual(f.waits,[15000]);
  assert.equal(isHealthy({status:'Unhealthy',checks:[{name:'db',status:'Healthy'}]}),false);
});
test('HTML missing security headers, wrong content type or invalid HTTP status fails without logging body',async()=>{
  const secret='unexpected-body-marker';
  const f=fixture({page:()=>new Response('<html>'+secret+'</html>',{headers:{'content-type':'text/html'}})});
  const report=await f.run(null);
  assert.equal(report.completed,false);
  assert.equal(report.checks.at(-1).name,'page');
  assert.equal(JSON.stringify(report).includes(secret),false);
  assert.equal(f.logs.join('').includes(secret),false);
  const redirect=fixture({page:()=>new Response(null,{status:302,headers:{location:'https://example.com'}})});
  assert.equal((await redirect.run(null)).completed,false);
});
test('catalogue requires parsed public DTO array, not arbitrary JSON or HTML',async()=>{
  assert.equal(validCatalogue([],API[0]),true);
  assert.equal(validCatalogue([{id:1,name:'service'}],API[0]),true);
  assert.equal(validCatalogue([{id:1,fullName:'doctor'}],API[1]),true);
  assert.equal(validCatalogue([{id:1,fullName:'doctor'}],API[0]),false);
  for(const body of [{error:'unavailable'},[{id:'1',name:'service'}],null]){
    const f=fixture({api:()=>json(body)});
    assert.equal((await f.run(null)).checks.at(-1).name,'catalogue');
    assert.equal((await f.run(null)).completed,false);
  }
});
test('only canonical HTTPS redirect passes, with no arbitrary external fetch',async()=>{
  assert.equal(validRedirect(301,origin+'/'),true);
  assert.equal(validRedirect(308,origin+'/pages/'),true);
  for(const url of ['https://example.com/','/','https://user@dental-clinic-vjux.onrender.com/']){
    assert.equal(validRedirect(302,url),false);
  }
  const f=fixture({redirect:new Response(null,{status:302,headers:{location:'https://example.com'}})});
  assert.equal((await f.run(null)).completed,false);
  assert.ok(f.calls.every(x=>!x.url.includes('example.com')));
});
test('oversized response is bounded and fails rather than becoming successful HTML',async()=>{
  const f=fixture({page:()=>new Response('<html>'+'x'.repeat(2*1024*1024),{headers:{'content-type':'text/html'}})});
  const report=await f.run(null);
  assert.equal(report.completed,false);
  assert.equal(report.checks.at(-1).name,'page');
});
