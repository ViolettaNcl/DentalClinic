import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { ROUTES, localOrigin, parseOptions, summarize, measureOnce, runBaseline } from '../../scripts/benchmark-public-api.mjs';

test('benchmark accepts only HTTP loopback origins and bounded options',()=>{
    assert.equal(localOrigin('http://127.0.0.1:5192/'),'http://127.0.0.1:5192');
    assert.equal(localOrigin('http://[::1]:5192'),'http://[::1]:5192');
    for(const url of ['https://127.0.0.1','https://example.com','http://example.com','http://127.0.0.1/api/service','http://u:p@127.0.0.1','http://127.0.0.1?x=y']){
        assert.throws(()=>localOrigin(url));
    }
    assert.throws(()=>parseOptions(['--samples','101']));
    assert.throws(()=>parseOptions(['--repeats','0']));
    assert.throws(()=>parseOptions(['--timeout-ms','-1']));
    assert.throws(()=>parseOptions(['--base','http://example.com']));
    assert.equal(parseOptions([]).samples,30);
    assert.equal(parseOptions(['--warmup','0']).warmup,0);
});
test('latency percentiles exclude failed samples but errors remain visible',()=>{
    const samples=[10,20,30,40].map(durationMs=>({outcome:'ok',durationMs}));
    samples.push({outcome:'timeout',durationMs:999});
    assert.deepEqual(summarize(samples),{attempted:5,successes:4,failures:{timeout:1},errorRate:.2,p50Ms:25,p95Ms:40,minMs:10,maxMs:40});
    assert.equal(summarize([{outcome:'http_error',durationMs:5}]).p95Ms,null);
    assert.equal(summarize([]).errorRate,null);
});
test('baseline uses sequential allowlisted requests, separates warmup and skips failing routes',async()=>{
    let active=0,peak=0,calls=0;
    const request=async(base,route)=>{
        active++;peak=Math.max(peak,active);calls++;
        await Promise.resolve();active--;
        return {route,outcome:route==='/health'?'http_error':'ok',durationMs:2};
    };
    const results=await runBaseline(parseOptions(['--warmup','2','--samples','3','--repeats','2']),request);
    assert.equal(results.length,ROUTES.length*2);
    assert.equal(peak,1);
    assert.equal(calls,32);
    for(const row of results){
        if(row.route==='/health'){assert.equal(row.skipped,true);assert.equal(row.warmup.length,1);assert.equal(row.samples.length,0);}
        else {assert.equal(row.skipped,false);assert.equal(row.warmup.length,2);assert.equal(row.summary.successes,3);}
    }
});
test('local HTTP fixture: success, redirect refusal, body limit and timeout',async t=>{
    let redirectTargetReached=false;
    const server=createServer((req,res)=>{
        if(req.url==='/health'){res.end('{"status":"Healthy"}');return;}
        if(req.url==='/api/clinic/profile'){res.writeHead(302,{Location:'/redirect-target'});res.end();return;}
        if(req.url==='/redirect-target'){redirectTargetReached=true;res.end();return;}
        if(req.url==='/api/doctor'){res.end('x'.repeat(2048));return;}
        if(req.url==='/api/service'){return;}
        res.writeHead(404).end();
    });
    await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
    t.after(async()=>{server.closeAllConnections();await new Promise(ok=>server.close(ok));});
    const base='http://127.0.0.1:'+server.address().port;
    const healthy=await measureOnce(base,'/health',1000);
    assert.equal(healthy.status,200);assert.equal(healthy.outcome,'ok');assert.ok(healthy.bytes>0);
    const redirected=await measureOnce(base,'/api/clinic/profile',1000);
    assert.equal(redirected.status,302);assert.equal(redirected.outcome,'http_error');assert.equal(redirectTargetReached,false);
    const oversized=await measureOnce(base,'/api/doctor',1000,1024);
    assert.equal(oversized.outcome,'response_too_large');
    const slow=await measureOnce(base,'/api/service',100);
    assert.equal(slow.outcome,'timeout');
    await assert.rejects(measureOnce(base,'/api/auth/logout',1000),/allowlist/);
});
