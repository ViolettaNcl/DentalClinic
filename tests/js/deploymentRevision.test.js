import test from 'node:test';
import assert from 'node:assert/strict';
import { expectedRevision, inspectResponse, checkOnce, verifyDeployment } from '../../scripts/check-deployment-revision.mjs';
const sha='0123456789abcdef0123456789abcdef01234567';
const other='a'.repeat(40);
const response=(payload, headers={'content-type':'application/json','cache-control':'no-store'}) =>
  new Response(JSON.stringify(payload),{status:200,headers});
test('full SHA only',()=>{
  assert.equal(expectedRevision(sha.toUpperCase()),sha);
  for(const value of [undefined,'',sha+'\n','short','z'.repeat(40)]) assert.throws(()=>expectedRevision(value));
});
test('requires a valid minimal JSON payload, uncached response and exact SHA',async()=>{
  assert.deepEqual(await inspectResponse(response({revision:sha}),sha),{state:'matched',observed:sha});
  assert.deepEqual(await inspectResponse(response({revision:other}),sha),{state:'mismatch',observed:other});
  assert.equal((await inspectResponse(response({revision:sha, secret:'private'}),sha)).state,'invalid_payload');
  assert.equal((await inspectResponse(response({revision:sha},{'content-type':'application/json'}),sha)).state,'cache_policy_missing');
  assert.equal((await inspectResponse(response({revision:'private'}),sha)).state,'invalid_payload');
  assert.equal((await inspectResponse(response({revision:'a'.repeat(20000)}),sha)).state,'invalid_payload');
  assert.deepEqual(await inspectResponse(new Response(null,{status:503}),sha),{state:'http_error',status:503});
});
test('only canonical HTTPS read endpoint, redirects disabled',async()=>{
  const result=await checkOnce(sha,async(url,options)=>{
    assert.equal(url,'https://dental-clinic-vjux.onrender.com/health/revision');
    assert.equal(options.method,'GET'); assert.equal(options.redirect,'manual');
    return response({revision:sha});
  });
  assert.equal(result.state,'matched');
  assert.equal((await checkOnce(sha,async()=>{throw Error('offline')})).state,'unreachable');
});
test('requires consecutive matches, resets on stale/unreachable revision and bounds retries',async()=>{
  const sequence=['matched','mismatch','matched','matched'];
  let calls=0, waits=0;
  const result=await verifyDeployment(sha,{attempts:4,intervalMs:0,check:async()=>({state:sequence[calls++]}),wait:async()=>waits++,log:()=>{}});
  assert.deepEqual(result,{matched:true,expected:sha,attempts:4});
  assert.equal(waits,3);
  assert.equal((await verifyDeployment(sha,{attempts:2,intervalMs:0,check:async()=>({state:'mismatch'}),wait:async()=>{},log:()=>{}})).matched,false);
  await assert.rejects(verifyDeployment(sha,{attempts:21}));
});

test('failed deployment polling records HTTP status without leaking the response body', async()=>{
  const logs=[];
  const result=await verifyDeployment(sha,{attempts:2,intervalMs:0,
    check:expected=>checkOnce(expected,async()=>new Response('private response body',{status:503})),
    wait:async()=>{},log:row=>logs.push(JSON.parse(row))});
  assert.equal(result.matched,false);
  assert.deepEqual(logs.map(row=>({state:row.state,status:row.status})),[
    {state:'http_error',status:503},{state:'http_error',status:503}]);
  assert.equal(JSON.stringify(logs).includes('private response body'),false);
});
