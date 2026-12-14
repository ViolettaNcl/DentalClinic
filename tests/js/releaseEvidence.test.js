import test from 'node:test';
import assert from 'node:assert/strict';
import { GATES, latestRun, collectEvidence, finalizeEvidence, checkLiveHealth, checkLivePages } from '../../scripts/collect-release-evidence.mjs';
const sha='0123456789abcdef0123456789abcdef01234567';
const other='a'.repeat(40);
const run=(gate,id,overrides={})=>({id,head_sha:sha,head_branch:'main',name:gate.workflow,path:gate.path,run_attempt:1,event:gate.events[0],status:'completed',conclusion:'success',...overrides});
const goodRuns=()=>GATES.map((gate,i)=>run(gate,i+100));
const goodJobs=async id=>GATES.filter((_,i)=>id===i+100).flatMap(g=>g.jobs.map(name=>({name,status:'completed',conclusion:'success'})));
const collect=overrides=>collectEvidence({sha,runs:goodRuns(),getJobs:goodJobs,pagesEnabled:true,...overrides});
const live={getMainHead:async()=>sha,health:async()=> 'passed',revisionCheck:async()=>({state:'matched',observed:sha}),pages:async()=> 'passed'};
const response=(body,headers={'content-type':'application/json'})=>new Response(JSON.stringify(body),{status:200,headers});
test('only exact main revision, workflow path, approved event and latest attempt count',()=>{
  const gate=GATES[0];
  const runs=[run(gate,10),run(gate,11,{head_sha:other}),run(gate,12,{head_branch:'feature'}),run(gate,13,{event:'pull_request'}),run(gate,14,{conclusion:'failure'}),run(gate,14,{run_attempt:2}),run(gate,15,{path:'.github/workflows/other.yml'}),run(gate,16,{run_attempt:0})];
  assert.equal(latestRun(runs,sha,gate).id,14);
  assert.equal(latestRun(runs,sha,gate).run_attempt,2);
  assert.equal(latestRun(runs,other,gate).id,11);
  assert.equal(latestRun([],sha,gate),null);
});
test('all gates require exact successful evidence and real required jobs',async()=>{
  const report=await collect();
  assert.equal(report.workflowEligible,true);
  assert.equal(report.eligible,undefined);
  assert.equal(report.gates.length,5);
  assert.ok(report.gates.every(g=>g.status==='passed'&&g.runUrl.includes('/attempts/1')));
  assert.equal((await finalizeEvidence(report,live)).eligible,true);
});
test('Pages disabled, skipped deployment job and missing workflow all block release',async()=>{
  const runs=goodRuns().filter(r=>r.name!=='CodeQL');
  const getJobs=async id=>id===103?[{name:'smoke',status:'completed',conclusion:'success'},{name:'Verify exact deployed revision',status:'completed',conclusion:'skipped'}]:goodJobs(id);
  const report=await collect({runs,getJobs,pagesEnabled:false});
  assert.equal(report.workflowEligible,false);
  assert.equal(report.gates[1].status,'missing');
  assert.equal(report.gates[3].status,'job_not_verified');
  assert.equal(report.gates[4].status,'pages_not_enabled');
  assert.equal((await finalizeEvidence(report,live)).eligible,false);
});
test('latest failed or pending run and unavailable job evidence cannot pass',async()=>{
  const runs=[...goodRuns(),run(GATES[0],500,{conclusion:'failure'}),run(GATES[2],501,{status:'in_progress',conclusion:null})];
  const report=await collect({runs,getJobs:async()=>{throw Error('offline')}});
  assert.equal(report.workflowEligible,false);
  assert.equal(report.gates[0].status,'failed');
  assert.equal(report.gates[2].status,'pending');
  assert.equal(report.gates[3].status,'job_unavailable');
  assert.equal(report.gates[4].status,'job_unavailable');
});
test('scheduled availability and dry-run documentation do not establish publication',async()=>{
  const runs=goodRuns();
  runs[3]=run(GATES[3],103,{event:'schedule'});
  const report=await collect({runs,getJobs:async()=>[]});
  assert.equal(report.workflowEligible,false);
  assert.equal(report.gates[3].status,'missing');
  assert.equal(report.gates[4].status,'job_not_verified');
});
test('successful workflow cannot hide missing, duplicate or skipped required jobs',async()=>{
  const getJobs=async id=>{
    const jobs=await goodJobs(id);
    if(id===100)return [];
    if(id===101)return [jobs[0],jobs[0],jobs[1]];
    if(id===102)return [{...jobs[0],conclusion:'skipped'}];
    return jobs;
  };
  const report=await collect({getJobs});
  assert.deepEqual(report.gates.slice(0,3).map(g=>g.status),Array(3).fill('job_not_verified'));
  assert.equal(report.workflowEligible,false);
});
test('job evidence is bound to the exact latest attempt',async()=>{
  const runs=goodRuns();
  runs.push(run(GATES[0],100,{run_attempt:2}));
  const calls=[];
  const report=await collect({runs,getJobs:async(id,attempt)=>{calls.push([id,attempt]);return goodJobs(id);}});
  assert.deepEqual(calls,[[100,2],[101,1],[102,1],[103,1],[104,1]]);
  assert.equal(report.gates[0].runAttempt,2);
});
test('main moved before or during live checks blocks eligibility',async()=>{
  const report=await collect();
  let requests=0;
  const stale=await finalizeEvidence(report,{...live,getMainHead:async()=>other,health:async()=>{requests++;return 'passed';}});
  assert.equal(stale.eligible,false);
  assert.equal(stale.mainStable,false);
  assert.equal(requests,0);
  let calls=0;
  const changed=await finalizeEvidence(report,{...live,getMainHead:async()=>++calls===1?sha:other});
  assert.equal(changed.eligible,false);
  assert.equal(changed.mainStable,false);
  const missing=await finalizeEvidence(report,{...live,getMainHead:async()=>{throw Error('offline');}});
  assert.equal(missing.eligible,false);
  assert.equal(missing.mainBefore,null);
});
test('fresh live failures block otherwise green workflows; disabled Pages does not prevent Render evidence',async()=>{
  const report=await collect();
  const failed=await finalizeEvidence(report,{...live,revisionCheck:async()=>({state:'matched',observed:other}),pages:async()=>{throw Error('offline');}});
  assert.equal(failed.eligible,false);
  assert.deepEqual(failed.live,{health:'passed',renderRevision:'not_verified',pagesRevision:'not_verified'});
  const noPages=await finalizeEvidence(await collect({pagesEnabled:false}),{...live,pages:async()=>{throw Error('must not fetch');}});
  assert.deepEqual(noPages.live,{health:'passed',renderRevision:'passed',pagesRevision:'not_run'});
  assert.equal(noPages.eligible,false);
});
test('live health and Pages checks use fixed read-only endpoints and validate data',async()=>{
  const healthRequest=async(url,options)=>{
    assert.equal(url,'https://dental-clinic-vjux.onrender.com/health');
    assert.equal(options.method,'GET');assert.equal(options.redirect,'manual');
    return response({status:'Healthy',checks:[{name:'db',status:'Healthy'}]});
  };
  assert.equal(await checkLiveHealth(healthRequest),'passed');
  assert.equal(await checkLiveHealth(async()=>response({status:'Healthy',checks:[]})),'not_verified');
  assert.equal(await checkLiveHealth(async()=>response({status:'Healthy',checks:[{name:'db',status:'Unhealthy'}]})),'not_verified');
  assert.equal(await checkLivePages(sha,async(url,options)=>{
    assert.equal(url,'https://violettancl.github.io/DentalClinic/revision.json?revision='+sha);
    assert.equal(options.redirect,'manual');return response({schemaVersion:1,revision:sha});
  }),'passed');
  assert.equal(await checkLivePages(sha,async()=>response({schemaVersion:1,revision:other})),'not_verified');
  assert.equal(await checkLivePages(sha,async()=>response({schemaVersion:1,revision:sha,secret:'x'})),'not_verified');
  assert.equal(await checkLivePages(sha,async()=>response({schemaVersion:1,revision:sha,padding:'x'.repeat(20000)})),'not_verified');
  assert.equal(await checkLivePages(sha,async()=>new Response(null,{status:302,headers:{location:'https://example.com'}})),'not_verified');
});
