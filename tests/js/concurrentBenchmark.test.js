import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { LEVELS, parseOptions, runConcurrentBenchmark } from '../../scripts/benchmark-concurrent-api.mjs';
import { ROUTES } from '../../scripts/benchmark-public-api.mjs';

const options = {base: 'http://127.0.0.1:5192', samples: 8, timeoutMs: 1000, fixture: 'synthetic-v1'};
const ok = route => ({route, outcome: 'ok', status: 200, durationMs: 2});

test('rejects remote destinations, non-HTTP origins, paths, credentials and excessive work', async () => {
  for (const base of ['https://127.0.0.1:5192','http://example.org','http://127.0.0.1:5192/path','http://u:p@127.0.0.1:5192']) {
    assert.throws(() => parseOptions(['--base',base]));
    await assert.rejects(runConcurrentBenchmark({...options,base}, async () => {throw Error('must not request');}));
  }
  for (const args of [['--samples','101'],['--samples','7'],['--timeout-ms','5001'],['--fixture','secret value'],['--concurrency','100']]) {
    assert.throws(() => parseOptions(args));
  }
});

test('runs exact route and level matrix with bounded simultaneous requests', async () => {
  let active=0, peak=0, calls=0;
  const report=await runConcurrentBenchmark(options, async (_,route) => {
    calls++; active++; peak=Math.max(peak,active);
    await delay(1); active--; return ok(route);
  });
  assert.equal(report.completed,true);
  assert.equal(calls, ROUTES.length*(1+LEVELS.length*options.samples));
  assert.equal(peak,8);
  assert.equal(report.results.length,12);
  for(const row of report.results) {
    assert.equal(row.attempted,options.samples);
    assert.equal(row.successes,options.samples);
    assert.equal(row.peakInFlight,row.concurrency);
    assert.equal(row.errorRate,0);
    assert.equal(row.p95Ms,2);
  }
});

test('failed warmup does not start measured traffic', async () => {
  let calls=0;
  const report=await runConcurrentBenchmark(options, async (_,route) => {
    calls++; return {...ok(route), outcome:'http_error',status:503};
  });
  assert.equal(calls,1);
  assert.equal(report.completed,false);
  assert.equal(report.results.length,0);
});

test('failed measured stage stops escalation and retains error evidence', async () => {
  let calls=0;
  const report=await runConcurrentBenchmark(options, async (_,route) => {
    calls++;
    return calls === ROUTES.length+1 ? {...ok(route),outcome:'timeout',status:null} : ok(route);
  });
  assert.equal(report.completed,false);
  assert.equal(report.results.length,1);
  assert.equal(report.results[0].concurrency,1);
  assert.equal(report.results[0].failures.timeout,1);
  assert.equal(report.results[0].successes,7);
  assert.equal(calls,ROUTES.length+options.samples);
});

test('actual loopback HTTP fixture receives only allowed GETs and real overlapping requests', async t => {
  let active=0, peak=0;
  const seen=[];
  const server=createServer(async (req,res) => {
    seen.push([req.method,req.url]); active++; peak=Math.max(peak,active);
    await delay(12); active--;
    res.writeHead(200,{'content-type':'application/json'}); res.end('{}');
  });
  server.listen(0,'127.0.0.1'); await once(server,'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const report=await runConcurrentBenchmark({...options,base:'http://127.0.0.1:'+server.address().port});
  assert.equal(report.completed,true);
  assert.equal(seen.length, ROUTES.length*(1+LEVELS.length*options.samples));
  assert.ok(seen.every(([method,route])=>method==='GET'&&ROUTES.includes(route)));
  assert.ok(peak>=2 && peak<=8);
  assert.ok(report.results.every(row=>row.p95Ms>0 && row.successfulRequestsPerSecond>0));
});
