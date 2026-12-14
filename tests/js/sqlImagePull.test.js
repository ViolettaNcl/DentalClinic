import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const script=fileURLToPath(new URL('../../scripts/pull-sql-lab-image.sh',import.meta.url));
const digest='sha256:'+'a'.repeat(64);
const image='mcr.microsoft.com/mssql/server:2022-test@'+digest;
const canonical='mcr.microsoft.com/mssql/server@'+digest;
const linux={skip:process.platform!=='linux'};
function fixture(t, {failures=0, inspect='ok', ref=image}={}) {
  const dir=mkdtempSync(join(tmpdir(),'dc-sql-pull-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const fake=(name,body)=>writeFileSync(join(dir,name),'#!/bin/bash\nset -euo pipefail\n'+body+'\n',{mode:0o700});
  fake('docker',`
if [[ "$1" == pull ]]; then
  [[ "$2" == "$EXPECTED_IMAGE" ]] || exit 99
  echo pull >> calls
  count=$(grep -c '^pull$' calls)
  if (( count <= FAILURES )); then exit 1; fi
elif [[ "$1" == image && "$2" == inspect ]]; then
  echo inspect >> calls
  [[ "${"$"}4" == '{{range .RepoDigests}}{{println .}}{{end}}' ]] || exit 99
  [[ "${"$"}5" == "$EXPECTED_IMAGE" ]] || exit 99
  if [[ "$INSPECT" == error ]]; then exit 1; fi
  if [[ "$INSPECT" == mismatch ]]; then echo wrong; else echo "$CANONICAL"; fi
else exit 99
fi`);
  fake('timeout',`[[ "$1" == --kill-after=10s && "$2" == 240s ]] || exit 99
shift 2
exec "$@"`);
  fake('sleep','echo "sleep:$1" >> calls');
  const result=spawnSync('bash',[script],{cwd:dir,encoding:'utf8',timeout:10000,env:{
    ...process.env,PATH:dir+delimiter+process.env.PATH,SQL_LAB_IMAGE:ref,
    EXPECTED_IMAGE:image,CANONICAL:canonical,FAILURES:String(failures),INSPECT:inspect}});
  const report=existsSync(join(dir,'sql-lab-pull.json'))?JSON.parse(readFileSync(join(dir,'sql-lab-pull.json'),'utf8')):null;
  const calls=existsSync(join(dir,'calls'))?readFileSync(join(dir,'calls'),'utf8').trim().split('\n'):[];
  return {result,report,calls};
}
test('pinned image pull succeeds and verifies digest',linux,t=>{
  const {result,report,calls}=fixture(t);
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(calls,['pull','inspect']);
  assert.deepEqual(report,{schemaVersion:1,attempts:1,status:'verified',expectedDigest:digest});
});
test('transport failures retry identical digest with bounded backoff',linux,t=>{
  const {result,report,calls}=fixture(t,{failures:2});
  assert.equal(result.status,0,result.stderr);
  assert.deepEqual(calls,['pull','sleep:10','pull','sleep:20','pull','inspect']);
  assert.equal(report.attempts,3);
  assert.equal(report.status,'verified');
});
test('exhausted pulls fail closed without starting SQL',linux,t=>{
  const {result,report,calls}=fixture(t,{failures:3});
  assert.equal(result.status,1);
  assert.equal(report.status,'pull_failed');
  assert.deepEqual(calls,['pull','sleep:10','pull','sleep:20','pull']);
});
test('digest mismatch and inspection error do not retry or pass',linux,t=>{
  for(const [inspect,status] of [['mismatch','digest_mismatch'],['error','inspection_failed']]){
    const f=fixture(t,{inspect});
    assert.equal(f.result.status,1);
    assert.equal(f.report.status,status);
    assert.deepEqual(f.calls,['pull','inspect']);
  }
});
test('mutable and foreign images are rejected before Docker calls',linux,t=>{
  for(const ref of ['mcr.microsoft.com/mssql/server:latest','evil.example/sql:tag@'+digest,'']){
    const f=fixture(t,{ref});
    assert.equal(f.result.status,2);
    assert.equal(f.report,null);
    assert.deepEqual(f.calls,[]);
  }
});
