// Read-only release preflight. Exact main revision, latest run attempts, no release writes.
import { execFileSync } from 'node:child_process';
import { writeFileSync, appendFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expectedRevision } from './check-deployment-revision.mjs';

export const REPO = 'ViolettaNcl/DentalClinic';
export const GATES = Object.freeze([
  {name:'Application CI', workflow:'CI', events:['push']},
  {name:'CodeQL', workflow:'CodeQL', events:['push']},
  {name:'SQL integration and load lab', workflow:'SQL Server integration lab', events:['push','workflow_dispatch']},
  {name:'Render revision', workflow:'Production Smoke', events:['push','workflow_dispatch'], job:'Verify exact deployed revision'},
  {name:'GitHub Pages publication', workflow:'Documentation portal', events:['workflow_dispatch'], job:'Verify published handbook revision'},
]);
export function latestRun(runs, sha, gate) {
  const expected = expectedRevision(sha);
  return runs.filter(run => run.head_sha === expected && run.head_branch === 'main' &&
    run.name === gate.workflow && gate.events.includes(run.event) && Number.isSafeInteger(run.id))
    .sort((a,b) => b.id-a.id)[0] ?? null;
}
export async function collectEvidence({sha, runs, getJobs, pagesEnabled}) {
  const revision = expectedRevision(sha);
  const gates = [];
  for (const gate of GATES) {
    const run = latestRun(runs, revision, gate);
    let status = 'missing';
    let jobConclusion = null;
    if (run) {
      status = run.status !== 'completed' ? 'pending' : run.conclusion !== 'success' ? 'failed' : 'passed';
      if (gate.job && status === 'passed') {
        try {
          const jobs = await getJobs(run.id);
          const matches = jobs.filter(j => j.name === gate.job);
          jobConclusion = matches.length === 1 ? matches[0].conclusion : null;
          if (matches.length !== 1 || matches[0].status !== 'completed' || jobConclusion !== 'success') status = 'job_not_verified';
        } catch { status = 'job_unavailable'; }
      }
    }
    if (gate.workflow === 'Documentation portal' && pagesEnabled !== true) status = 'pages_not_enabled';
    gates.push({name:gate.name, workflow:gate.workflow, status,
      runId:run?.id ?? null, runUrl:run ? 'https://github.com/'+REPO+'/actions/runs/'+run.id : null,
      runConclusion:run?.conclusion ?? null, requiredJob:gate.job ?? null, jobConclusion});
  }
  return {schemaVersion:1, repository:REPO, revision, scope:'portfolio release preflight; not commercial clearance or a release tag',
    pagesEnabled:pagesEnabled === true, eligible:gates.every(g=>g.status==='passed'), gates};
}

function api(path, args=[], paginated=false) {
  const result = execFileSync('gh',['api','--method','GET',path,...args,...(paginated?['--paginate','--slurp']:[])],
    {encoding:'utf8',stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024});
  return JSON.parse(result);
}
async function main() {
  const sha=expectedRevision(process.env.GITHUB_SHA);
  if (process.env.GITHUB_REPOSITORY !== REPO || process.env.GITHUB_REF !== 'refs/heads/main')
    throw new Error('Release preflight must run on the canonical main branch');
  const repo=api('repos/'+REPO);
  const pages=api('repos/'+REPO+'/actions/runs',['-f','head_sha='+sha,'-f','branch=main','-f','per_page=100'],true);
  const runs=pages.flatMap(page=>page.workflow_runs);
  const report=await collectEvidence({sha,runs,pagesEnabled:repo.has_pages,
    getJobs:async id=>api('repos/'+REPO+'/actions/runs/'+id+'/jobs',['-f','filter=latest','-f','per_page=100'],true).flatMap(page=>page.jobs)});
  writeFileSync('release-evidence.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
  if(process.env.GITHUB_STEP_SUMMARY) {
    const summary=['### Portfolio release preflight','', 'Revision: `'+sha+'`','',
      '| Gate | Status | Evidence |','|---|---|---|',
      ...report.gates.map(g=>'| '+g.name+' | '+g.status+' | '+(g.runUrl?'[workflow]('+g.runUrl+')':'—')+' |'),
      '',report.eligible?'All recorded workflow gates passed. Verify live endpoints and review the release notes before tagging.':'Release is blocked. No tag or release was created.',''].join('\n');
    appendFileSync(process.env.GITHUB_STEP_SUMMARY,summary);
  }
  if(!report.eligible)process.exitCode=1;
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(()=>{console.error('Release evidence could not be collected from GitHub Actions. No release was created.');process.exitCode=1;});
}
