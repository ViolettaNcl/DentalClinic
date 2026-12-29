// Read-only deployed revision verification. No tokens, arbitrary URLs or response bodies in logs.
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ORIGIN = 'https://dental-clinic-vjux.onrender.com';
const SHA = /^[a-fA-F0-9]{40}$/;
const MAX_BYTES = 16 * 1024;
export function expectedRevision(value) {
  if (typeof value !== 'string' || !SHA.test(value) || value.length !== 40)
    throw new Error('Expected a complete 40-character commit SHA');
  return value.toLowerCase();
}

export async function inspectResponse(response, expected) {
  if (!response.ok) return {state: 'http_error', status: response.status};
  if (!response.headers.get('cache-control')?.split(',').some(v => v.trim().toLowerCase() === 'no-store'))
    return {state: 'cache_policy_missing'};
  if (!response.headers.get('content-type')?.toLowerCase().startsWith('application/json'))
    return {state: 'invalid_payload'};
  const reader = response.body?.getReader();
  if (!reader) return {state: 'invalid_payload'};
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return {state: 'invalid_payload'};
      }
      chunks.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  let json;
  try { json = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { return {state: 'invalid_payload'}; }
  if (!json || typeof json !== 'object' || Object.keys(json).length !== 1 ||
      typeof json.revision !== 'string' || json.revision.length !== 40 || !SHA.test(json.revision))
    return {state: 'invalid_payload'};
  const observed = json.revision.toLowerCase();
  return {state: observed === expectedRevision(expected) ? 'matched' : 'mismatch', observed};
}

export async function checkOnce(expected, request = fetch) {
  const sha = expectedRevision(expected);
  try {
    const response = await request(ORIGIN + '/health/revision', {
      method: 'GET', redirect: 'manual', cache: 'no-store',
      headers: {'Accept': 'application/json', 'Cache-Control': 'no-cache'},
      signal: AbortSignal.timeout(10000),
    });
    try { return await inspectResponse(response, sha); }
    finally { if (response.body && !response.bodyUsed && !response.body.locked) await response.body.cancel(); }
  } catch { return {state: 'unreachable'}; }
}

export async function verifyDeployment(expected, {attempts = 20, intervalMs = 15000, check = checkOnce, wait = sleep, log = console.log} = {}) {
  const sha = expectedRevision(expected);
  if (!Number.isInteger(attempts) || attempts < 1 || attempts > 20 ||
      !Number.isInteger(intervalMs) || intervalMs < 0 || intervalMs > 15000)
    throw new Error('Invalid bounded polling configuration');
  // Require two consecutive observations to avoid declaring success during a rolling update.
  let consecutive = 0;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const result = await check(sha);
    log(JSON.stringify({attempt, state: result.state, status: result.status ?? null, observed: result.observed ?? null}));
    consecutive = result.state === 'matched' ? consecutive + 1 : 0;
    if (consecutive >= 2) return {matched: true, expected: sha, attempts: attempt};
    if (attempt < attempts) await wait(intervalMs);
  }
  return {matched: false, expected: sha, attempts};
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const args=process.argv.slice(2);
    if(args.length>1 || (args.length===1 && args[0]!=='--once')) throw Error('Use no arguments or --once');
    const expected=expectedRevision(process.env.GITHUB_SHA);
    const result=args.length===1
      ? await (async()=>{const observed=await checkOnce(expected);return {expected,matched:observed.state==='matched'&&observed.observed===expected,...observed};})()
      : await verifyDeployment(expected);
    console.log(JSON.stringify(result));
    if (!result.matched) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
