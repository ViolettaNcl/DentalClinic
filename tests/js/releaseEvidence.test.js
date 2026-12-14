import test from 'node:test';
import assert from 'node:assert/strict';
import { GATES, latestRun, collectEvidence } from '../../scripts/collect-release-evidence.mjs';
const sha='0123456789abcdef0123456789abcdef01234567';
const other='a'.repeat(40);
const run=(gate,id,overrides={})=>({id,head_sha:sha,head_branch:'main',name:gate.workflow,event:gate.events[0],status:'completed',conclusion:'success',...overrides});
const goodRuns=()=>GATES.map((gate,i)=>run(gate,i+100));
const goodJobs=async id=>GATES.filter((_,i)=>id===i+100).filter(g=>g.job).map(g=>({name:g.job,status:'completed',conclusion:'success'}));
test('only exact main revision and approved workflow event counts',()=>{
  const gate=GATES[0];
  const runs=[run(gate,10),run(gate,11,{head_sha:other}),run(gate,12,{head_branch:'feature'}),run(gate,13,{event:'pull_request'}),run(gate,14,{conclusion:'failure'})];
  assert.equal(latestRun(runs,sha,gate).id,14);
  assert.equal(latestRun(runs,other,gate).id,11);
  assert.equal(latestRun([],sha,gate),null);
});
test('all gates require exact successful evidence and real required jobs',async()=>{
  const report=await collectEvidence({sha,runs:goodRuns(),getJobs:goodJobs,pagesEnabled:true});
  assert.equal(report.eligible,true);
  assert.equal(report.gates.length,5);
  assert.ok(report.gates.every(g=>g.status==='passed'&&g.runUrl.includes('/actions/runs/')));
});
test('Pages disabled, skipped deployment job and missing workflow all block release',async()=>{
  const runs=goodRuns().filter(r=>r.name!=='CodeQL');
  const getJobs=async id=>id===103?[{name:'Verify exact deployed revision',status:'completed',conclusion:'skipped'}]:goodJobs(id);
  const report=await collectEvidence({sha,runs,getJobs,pagesEnabled:false});
  assert.equal(report.eligible,false);
  assert.equal(report.gates[1].status,'missing');
  assert.equal(report.gates[3].status,'job_not_verified');
  assert.equal(report.gates[4].status,'pages_not_enabled');
});
test('latest failed or pending run and unavailable job evidence cannot pass',async()=>{
  const runs=[...goodRuns(),run(GATES[0],500,{conclusion:'failure'}),run(GATES[2],501,{status:'in_progress',conclusion:null})];
  const report=await collectEvidence({sha,runs,getJobs:async()=>{throw Error('offline')},pagesEnabled:true});
  assert.equal(report.eligible,false);
  assert.equal(report.gates[0].status,'failed');
  assert.equal(report.gates[2].status,'pending');
  assert.equal(report.gates[3].status,'job_unavailable');
  assert.equal(report.gates[4].status,'job_unavailable');
});
test('scheduled availability and dry-run documentation do not establish publication',async()=>{
  const runs=goodRuns();
  runs[3]=run(GATES[3],103,{event:'schedule'});
  const report=await collectEvidence({sha,runs,getJobs:async()=>[],pagesEnabled:true});
  assert.equal(report.eligible,false);
  assert.equal(report.gates[3].status,'missing');
  assert.equal(report.gates[4].status,'job_not_verified');
});
