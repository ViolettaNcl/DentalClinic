import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTES,summarize} from '../../scripts/benchmark-public-api.mjs';
import {summarizeLab} from '../../scripts/summarize-sql-lab-evidence.mjs';

function fixture(){
    const report={schemaVersion:1,completed:true,checkoutRevision:'synthetic-fixture',
        options:{samples:30,warmup:5,repeats:3},results:[]};
    for(let repeat=1;repeat<=3;repeat++)for(const route of ROUTES){
        const sample=durationMs=>({route,outcome:'ok',status:200,durationMs});
        const samples=Array.from({length:30},(_,i)=>sample(repeat*10+i));
        report.results.push({repeat,route,skipped:false,samples,warmup:Array.from({length:5},()=>sample(1)),summary:summarize(samples)});
    }
    return report;
}
test('SQL lab pools measured samples and excludes warm-up from percentiles',()=>{
    const report=fixture(),result=summarizeLab(report);
    assert.equal(result.measuredRequests,360);
    assert.equal(result.warmups,60);
    assert.equal(result.routes[0].attempted,90);
    assert.equal(result.routes[0].successes,90);
    const actual=summarize(report.results.filter(r=>r.route===ROUTES[0]).flatMap(r=>r.samples));
    assert.equal(result.routes[0].p95Ms,actual.p95Ms);
    assert.equal(result.routes[0].p50Ms,actual.p50Ms);
});
test('SQL lab evidence rejects partial runs, non-200 samples and modified summaries',()=>{
    let p=fixture();p.results.pop();assert.throws(()=>summarizeLab(p));
    p=fixture();p.results[0].samples[0].status=503;assert.throws(()=>summarizeLab(p));
    p=fixture();p.results[0].summary.p95Ms=1;assert.throws(()=>summarizeLab(p));
    p=fixture();p.completed=false;assert.throws(()=>summarizeLab(p));
});
