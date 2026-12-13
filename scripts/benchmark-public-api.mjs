// Read-only sequential localhost baseline. No dependencies or production traffic.
import { parseArgs } from 'node:util';
import { performance } from 'node:perf_hooks';
import { execFileSync } from 'node:child_process';
import { availableParallelism, platform, arch, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROUTES = Object.freeze(['/health','/api/clinic/profile','/api/doctor','/api/service']);
const MAX_BYTES = 2 * 1024 * 1024;

export function localOrigin(value) {
    const url = new URL(value);
    if (url.protocol !== 'http:' || !['127.0.0.1','[::1]'].includes(url.hostname) ||
        url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
        throw new Error('Use an HTTP loopback origin, e.g. http://127.0.0.1:5192. No remote hosts, credentials or paths.');
    }
    return url.origin;
}

function integer(value, label, min, max) {
    if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < min || Number(value) > max) {
        throw new Error(`${label} must be an integer between ${min} and ${max}`);
    }
    return Number(value);
}

export function parseOptions(args) {
    const { values } = parseArgs({args,strict:true,allowPositionals:false,options:{
        base:{type:'string',default:'http://127.0.0.1:5192'},
        samples:{type:'string',default:'30'},warmup:{type:'string',default:'5'},
        repeats:{type:'string',default:'3'},'timeout-ms':{type:'string',default:'10000'},
        fixture:{type:'string',default:'unspecified'},help:{type:'boolean',default:false}
    }});
    if (values.help) return {help:true};
    if (values.fixture.length > 80 || /[\r\n]/.test(values.fixture)) throw new Error('Fixture label must be a short non-sensitive identifier');
    return {base:localOrigin(values.base),samples:integer(values.samples,'samples',1,100),
        warmup:integer(values.warmup,'warmup',0,10),repeats:integer(values.repeats,'repeats',1,5),
        timeoutMs:integer(values['timeout-ms'],'timeout-ms',100,60000),fixture:values.fixture};
}

export function summarize(samples) {
    const successful=samples.filter(x=>x.outcome==='ok').map(x=>x.durationMs).sort((a,b)=>a-b);
    const n=successful.length;
    const round=n=>Math.round(n*1000)/1000;
    const failures={};
    for (const sample of samples) if(sample.outcome!=='ok') failures[sample.outcome]=(failures[sample.outcome]||0)+1;
    return {attempted:samples.length,successes:n,failures,
        errorRate:samples.length?round((samples.length-n)/samples.length):null,
        p50Ms:n?round(n%2?successful[(n-1)/2]:(successful[n/2-1]+successful[n/2])/2):null,
        p95Ms:n?round(successful[Math.ceil(n*0.95)-1]):null,
        minMs:n?round(successful[0]):null,maxMs:n?round(successful[n-1]):null};
}

export async function measureOnce(base,route,timeoutMs,maxBytes=MAX_BYTES) {
    const origin=localOrigin(base);
    if(!ROUTES.includes(route)) throw new Error('Route is outside the read-only allowlist');
    const start=performance.now();
    const signal=AbortSignal.timeout(timeoutMs);
    let status=null, bytes=0;
    const result=outcome=>({route,outcome,status,bytes,durationMs:Math.round((performance.now()-start)*1000)/1000});
    try {
        const response=await fetch(new URL(route,origin),{method:'GET',redirect:'manual',cache:'no-store',
            headers:{Accept:'application/json'},signal});
        status=response.status;
        if(!response.ok) {
            await response.body?.cancel();
            return result('http_error');
        }
        if(response.body) {
            const reader=response.body.getReader();
            try {
                while(true) {
                    const {value,done}=await reader.read();
                    if(done) break;
                    bytes+=value.byteLength;
                    if(bytes>maxBytes) {
                        await reader.cancel();
                        return result('response_too_large');
                    }
                }
            } finally { reader.releaseLock(); }
        }
        return result('ok');
    } catch { return result(signal.aborted?'timeout':'network_error'); }
}

export async function runBaseline(options,request=measureOnce) {
    const base=localOrigin(options.base);
    const results=[];
    for(let repeat=1;repeat<=options.repeats;repeat++) {
        for(const route of ROUTES) {
            const warmup=[];
            const samples=[];
            for(let i=0;i<options.warmup;i++) {
                const sample=await request(base,route,options.timeoutMs);
                warmup.push(sample);
                if(sample.outcome!=='ok') break;
            }
            const warmupFailed=warmup.some(x=>x.outcome!=='ok');
            if(!warmupFailed) {
                for(let i=0;i<options.samples;i++) samples.push(await request(base,route,options.timeoutMs));
            }
            results.push({repeat,route,warmup,skipped:warmupFailed,summary:summarize(samples),samples});
        }
    }
    return results;
}

function checkout() {
    try {return execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();}
    catch {return null;}
}

async function main(args) {
    const options=parseOptions(args);
    if(options.help) {
        console.log('Usage: node scripts/benchmark-public-api.mjs [--base http://127.0.0.1:5192] [--samples 30] [--warmup 5] [--repeats 3] [--timeout-ms 10000] [--fixture local-seed-v1]');
        return;
    }
    const startedAt=new Date().toISOString();
    const results=await runBaseline(options);
    const completed=results.every(r=>!r.skipped&&r.summary.successes===options.samples);
    const report={schemaVersion:1,scope:'local read-only HTTP baseline; no deployed revision verification',
        startedAt,finishedAt:new Date().toISOString(),checkoutRevision:checkout(),
        environment:{node:process.version,platform:platform(),arch:arch(),logicalCpu:availableParallelism(),ramMiB:Math.round(totalmem()/1048576)},
        options,completed,results};
    console.log(JSON.stringify(report,null,2));
    if(!completed) process.exitCode=1;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
    main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
