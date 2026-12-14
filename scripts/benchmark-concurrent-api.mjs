// Bounded read-only concurrency lab. Loopback and existing allowlist only.
import { parseArgs } from 'node:util';
import { performance } from 'node:perf_hooks';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROUTES, localOrigin, measureOnce, summarize } from './benchmark-public-api.mjs';

export const LEVELS = Object.freeze([1, 4, 8]);
function boundedInteger(value, name, min, max) {
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) ||
      Number(value) < min || Number(value) > max) {
    throw new Error(name + ' must be an integer between ' + min + ' and ' + max);
  }
  return Number(value);
}
function validatedOptions(options) {
  if (typeof options.fixture !== 'string' || !/^[a-zA-Z0-9._-]{1,80}$/.test(options.fixture)) {
    throw new Error('Fixture must be a short non-sensitive identifier');
  }
  return {
    base: localOrigin(options.base),
    samples: boundedInteger(options.samples, 'samples', 8, 100),
    timeoutMs: boundedInteger(options.timeoutMs, 'timeout-ms', 100, 5000),
    fixture: options.fixture,
  };
}
export function parseOptions(args) {
  const { values } = parseArgs({args, strict: true, allowPositionals: false, options: {
    base: {type: 'string', default: 'http://127.0.0.1:5192'},
    samples: {type: 'string', default: '40'},
    'timeout-ms': {type: 'string', default: '2000'},
    fixture: {type: 'string', default: 'unspecified'},
    help: {type: 'boolean', default: false},
  }});
  return values.help ? {help: true} : validatedOptions({
    base: values.base, samples: values.samples, timeoutMs: values['timeout-ms'], fixture: values.fixture,
  });
}
export async function runConcurrentBenchmark(options, request = measureOnce) {
  const config = validatedOptions(options);
  const results = [];
  // One warmup per route before the measured stages; fail closed if unavailable.
  const warmup = [];
  for (const route of ROUTES) {
    const sample = await request(config.base, route, config.timeoutMs);
    warmup.push({route, outcome: sample.outcome, status: sample.status ?? null});
    if (sample.outcome !== 'ok') return {completed: false, warmup, results};
  }
  for (const concurrency of LEVELS) {
    for (const route of ROUTES) {
      let next = 0, active = 0, peakInFlight = 0;
      const measured = [];
      const start = performance.now();
      await Promise.all(Array.from({length: concurrency}, async () => {
        while (next < config.samples) {
          const index = next++;
          active++;
          peakInFlight = Math.max(peakInFlight, active);
          try {
            const sample = await request(config.base, route, config.timeoutMs);
            measured[index] = sample;
          } finally {
            active--;
          }
        }
      }));
      const elapsedMs = Math.max(performance.now() - start, 0.001);
      const summary = summarize(measured);
      results.push({route, concurrency, peakInFlight, elapsedMs: Math.round(elapsedMs * 1000) / 1000,
        successfulRequestsPerSecond: Math.round(summary.successes * 1000000 / elapsedMs) / 1000,
        ...summary});
      // Do not increase load on an unhealthy fixture.
      if (summary.successes !== config.samples) return {completed: false, warmup, results};
    }
  }
  return {completed: true, warmup, results};
}
function revision() {
  try { return execFileSync('git', ['rev-parse', 'HEAD'], {encoding: 'utf8', stdio: ['ignore','pipe','ignore']}).trim(); }
  catch { return null; }
}
async function main(args) {
  const options = parseOptions(args);
  if (options.help) {
    console.log('Usage: node scripts/benchmark-concurrent-api.mjs [--base http://127.0.0.1:5192] [--samples 40] [--timeout-ms 2000] [--fixture sql-server-2022-seeded-v1]');
    return;
  }
  const startedAt = new Date().toISOString();
  const result = await runConcurrentBenchmark(options);
  console.log(JSON.stringify({schemaVersion: 1, scope: 'bounded local read-only concurrent HTTP lab; no production SLA',
    checkoutRevision: revision(), startedAt, finishedAt: new Date().toISOString(),
    levels: LEVELS, options, ...result}, null, 2));
  if (!result.completed) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => {console.error(error.message); process.exitCode = 1;});
}
