// Summarize measured samples, not averages of individual run percentiles.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {ROUTES,summarize} from './benchmark-public-api.mjs';

export function summarizeLab(report){
    assert.equal(report.schemaVersion,1);
    assert.equal(report.completed,true);
    const {samples,warmup,repeats}=report.options;
    assert.equal(samples,30);
    assert.equal(warmup,5);
    assert.equal(repeats,3);
    assert.equal(report.results.length,ROUTES.length*repeats);
    const rows=[];
    for(const route of ROUTES){
        const groups=report.results.filter(x=>x.route===route);
        assert.deepEqual(groups.map(x=>x.repeat).sort((a,b)=>a-b),[1,2,3]);
        for(const group of groups){
            assert.equal(group.skipped,false);
            assert.equal(group.samples.length,samples);
            assert.equal(group.warmup.length,warmup);
            assert.ok([...group.warmup,...group.samples].every(x=>x.route===route&&x.outcome==='ok'&&
                x.status===200&&Number.isFinite(x.durationMs)&&x.durationMs>=0));
            assert.deepEqual(summarize(group.samples),group.summary);
        }
        rows.push({route,...summarize(groups.flatMap(g=>g.samples)),
            warmups:groups.reduce((n,g)=>n+g.warmup.length,0),
            series:groups.map(({repeat,summary})=>({repeat,p50Ms:summary.p50Ms,p95Ms:summary.p95Ms}))});
    }
    return {schemaVersion:1,scope:'Local SQL Server + ASP.NET Core sequential public API benchmark; no production SLA',
        checkoutRevision:report.checkoutRevision,environment:report.environment,
        startedAt:report.startedAt,finishedAt:report.finishedAt,
        measuredRequests:rows.reduce((n,r)=>n+r.attempted,0),
        warmups:rows.reduce((n,r)=>n+r.warmups,0),routes:rows};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
    try{
        const p=JSON.parse(readFileSync('sql-lab-benchmark.json','utf8'));
        const report=summarizeLab(p);
        const http=JSON.parse(readFileSync('sql-lab-http.json','utf8'));
        assert.equal(http.passed,true);
        const version=readFileSync('sql-lab-version.txt','utf8').match(/\d+\.\d+\.\d+\.\d+/)?.[0];
        assert.ok(version,'SQL Server version not recorded');
        const imageDigests=JSON.parse(readFileSync('sql-lab-image.json','utf8'));
        assert.ok(Array.isArray(imageDigests)&&imageDigests.some(x=>/^mcr\.microsoft\.com\/mssql\/server@sha256:[a-f0-9]{64}$/.test(x)));
        const result={...report,sqlServerVersion:version,imageDigests,httpRequests:http.steps.length,
            httpStatuses:http.steps.reduce((counts,s)=>({...counts,[s.status]:(counts[s.status]||0)+1}),{})};
        writeFileSync('sql-lab-summary.json',JSON.stringify(result,null,2)+'\n');
        console.log('SQL_LAB_SUMMARY '+JSON.stringify(result));
    }catch(error){console.error('SQL lab summary failed: '+error.message);process.exitCode=1;}
}
