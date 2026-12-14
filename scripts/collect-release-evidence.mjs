// Read-only release preflight. Exact main revision, latest run attempts and live evidence.
import { execFileSync } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expectedRevision, checkOnce } from './check-deployment-revision.mjs';

export const REPO = 'ViolettaNcl/DentalClinic';
const APP = 'https://dental-clinic-vjux.onrender.com';
const PAGES = 'https://violettancl.github.io/DentalClinic';
const MAX_BYTES = 16 * 1024;
export const GATES = Object.freeze([
  {name:'Application CI', workflow:'CI', path:'.github/workflows/ci.yml', events:['push'], jobs:['build']},
  {name:'CodeQL', workflow:'CodeQL', path:'.github/workflows/codeql.yml', events:['push'], jobs:['Analyze (csharp)','Analyze (javascript-typescript)']},
  {name:'SQL integration and load lab', workflow:'SQL Server integration lab', path:'.github/workflows/sql-lab.yml', events:['push','workflow_dispatch'], jobs:['sql']},
  {name:'Render revision', workflow:'Production Smoke', path:'.github/workflows/production-smoke.yml', events:['push','workflow_dispatch'], jobs:['smoke','Verify exact deployed revision']},
  {name:'GitHub Pages publication', workflow:'Documentation portal', path:'.github/workflows/docs-portal.yml', events:['workflow_dispatch'], jobs:['build','deploy','Verify published handbook revision']},
]);
export function latestRun(runs, sha, gate) {
  const expected = expectedRevision(sha);
  return runs.filter(run => run.head_sha === expected && run.head_branch === 'main' &&
    run.name === gate.workflow && run.path === gate.path && gate.events.includes(run.event) &&
    Number.isSafeInteger(run.id) && run.id > 0 && Number.isSafeInteger(run.run_attempt) && run.run_attempt > 0)
    .sort((a,b) => b.id-a.id || b.run_attempt-a.run_attempt)[0] ?? null;
}
export async function collectEvidence({sha, runs, getJobs, pagesEnabled}) {
  const revision = expectedRevision(sha);
  const gates = [];
  for (const gate of GATES) {
    const run = latestRun(runs, revision, gate);
    let status = 'missing';
    let jobs = [];
    if (run) {
      status = run.status !== 'completed' ? 'pending' : run.conclusion !== 'success' ? 'failed' : 'passed';
      if (status === 'passed') {
        try {
          const actual = await getJobs(run.id, run.run_attempt);
          jobs = gate.jobs.map(name => {
            const matches = actual.filter(j => j.name === name);
            const match = matches.length === 1 ? matches[0] : null;
            return {name, status:match?.status ?? 'missing', conclusion:match?.conclusion ?? null};
          });
          if (jobs.some(j => j.status !== 'completed' || j.conclusion !== 'success')) status = 'job_not_verified';
        } catch { status = 'job_unavailable'; }
      }
    }
    if (gate.workflow === 'Documentation portal' && pagesEnabled !== true) status = 'pages_not_enabled';
    gates.push({name:gate.name, workflow:gate.workflow, path:gate.path, status,
      runId:run?.id ?? null, runAttempt:run?.run_attempt ?? null,
      runUrl:run ? 'https://github.com/'+REPO+'/actions/runs/'+run.id+'/attempts/'+run.run_attempt : null,
      runConclusion:run?.conclusion ?? null, requiredJobs:gate.jobs, jobs});
  }
  return {schemaVersion:2, repository:REPO, revision,
    scope:'portfolio release preflight; not commercial clearance or a release tag',
    pagesEnabled:pagesEnabled === true, workflowEligible:gates.every(g=>g.status==='passed'), gates};
}

async function publicJson(url, request=fetch) {
  try {
    const response=await request(url,{method:'GET',redirect:'manual',cache:'no-store',
      headers:{Accept:'application/json','Cache-Control':'no-cache'},signal:AbortSignal.timeout(15000)});
    if (!response.ok || !response.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
      await response.body?.cancel();
      return null;
    }
    const reader=response.body?.getReader();
    if(!reader)return null;
    let size=0; const chunks=[];
    try {
      while(true) {
        const {value,done}=await reader.read();
        if(done)break;
        size+=value.byteLength;
        if(size>MAX_BYTES){await reader.cancel();return null;}
        chunks.push(Buffer.from(value));
      }
    } finally {reader.releaseLock();}
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {return null;}
}
export async function checkLiveHealth(request=fetch) {
  const result=await publicJson(APP+'/health',request);
  return result?.status==='Healthy' && Array.isArray(result.checks) &&
    result.checks.some(c=>c?.name==='db'&&c.status==='Healthy') ? 'passed' : 'not_verified';
}
export async function checkLivePages(sha, request=fetch) {
  const expected=expectedRevision(sha);
  const result=await publicJson(PAGES+'/revision.json?revision='+expected,request);
  return result && Object.keys(result).length===2 && result.schemaVersion===1 &&
    result.revision===expected ? 'passed' : 'not_verified';
}
export async function finalizeEvidence(report,{getMainHead,health=checkLiveHealth,revisionCheck=checkOnce,pages=checkLivePages}){
  const readHead=async()=>{try{return expectedRevision(await getMainHead());}catch{return null;}};
  const guarded=async fn=>{try{return await fn();}catch{return 'not_verified';}};
  const mainBefore=await readHead();
  const live={health:'not_run',renderRevision:'not_run',pagesRevision:'not_run'};
  const current=mainBefore===report.revision;
  if(current && report.gates.find(g=>g.workflow==='Production Smoke')?.status==='passed'){
    live.health=await guarded(health);
    live.renderRevision=await guarded(async()=>{
      // One fresh observation complements the two consecutive checks in the verified workflow.
      const result=await revisionCheck(report.revision);
      return result?.state==='matched' && result.observed===report.revision ? 'passed' : 'not_verified';
    });
  }
  if(current && report.gates.find(g=>g.workflow==='Documentation portal')?.status==='passed'){
    live.pagesRevision=await guarded(()=>pages(report.revision));
  }
  const mainAfter=await readHead();
  const mainStable=current && mainAfter===report.revision;
  return {...report,mainBefore,mainAfter,mainStable,live,
    eligible:report.workflowEligible && mainStable && Object.values(live).every(s=>s==='passed')};
}
function api(path, args=[], paginated=false) {
  const result = execFileSync('gh',['api','--method','GET',path,...args,...(paginated?['--paginate','--slurp']:[])],
    {encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024,timeout:60000});
  return JSON.parse(result);
}
async function main() {
  const sha=expectedRevision(process.env.GITHUB_SHA);
  if (process.env.GITHUB_REPOSITORY !== REPO || process.env.GITHUB_REF !== 'refs/heads/main')
    throw new Error('Release preflight must run on the canonical main branch');
  const repo=api('repos/'+REPO);
  const pages=api('repos/'+REPO+'/actions/runs',['-f','head_sha='+sha,'-f','branch=main','-f','per_page=100'],true);
  const runs=pages.flatMap(page=>page.workflow_runs);
  const workflowReport=await collectEvidence({sha,runs,pagesEnabled:repo.has_pages,
    getJobs:async (id,attempt)=>api('repos/'+REPO+'/actions/runs/'+id+'/attempts/'+attempt+'/jobs',['-f','per_page=100'],true).flatMap(page=>page.jobs)});
  const report=await finalizeEvidence(workflowReport,{getMainHead:async()=>api('repos/'+REPO+'/git/ref/heads/main').object.sha});
  writeFileSync('release-evidence.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
  if(process.env.GITHUB_STEP_SUMMARY) {
    const summary=['### Portfolio release preflight','', 'Revision: `'+sha+'`','',
      '| Gate | Status | Evidence |','|---|---|---|',
      ...report.gates.map(g=>'| '+g.name+' | '+g.status+' | '+(g.runUrl?'[workflow]('+g.runUrl+')':'—')+' |'),
      '', 'Main still points to candidate: '+report.mainStable,
      '', 'Fresh public health: '+report.live.health,
      '', 'Fresh Render revision: '+report.live.renderRevision,
      '', 'Fresh Pages revision: '+report.live.pagesRevision,
      '',report.eligible?'All exact-revision workflow and live gates passed. Owner review remains required before tagging.':'Release is blocked. No tag or release was created.',''].join('\n');
    appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  }
  if(!report.eligible)process.exitCode=1;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(()=>{console.error('Release evidence could not be collected from GitHub Actions. No release was created.');process.exitCode=1;});
}
