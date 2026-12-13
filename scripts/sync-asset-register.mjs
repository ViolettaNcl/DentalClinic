// Inventory tracked public media without granting or inferring usage rights.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, lstatSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MEDIA = /\.(glb|gltf|woff2?|ttf|otf|jpg|jpeg|png|webp|svg|avif|gif|ico|mp4|webm|mp3|wav)$/i;
const compare = (a,b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0;

export function gitBlobSha(bytes) {
    return createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
}

export function reconcileAssets(previous, inventory) {
    if (!Array.isArray(previous) || !Array.isArray(inventory)) throw new TypeError('Expected asset arrays');
    const old = new Map(previous.map(a => [a.path, a]));
    if (old.size !== previous.length) throw new Error('Duplicate old asset path');
    const seen = new Set();
    const counts = {added:0, changed:0, unchanged:0, removed:0};
    const assets = [...inventory].sort(compare).map(asset => {
        if (typeof asset.path !== 'string' || !asset.path.startsWith('wwwroot/') ||
            asset.path.split('/').includes('..') || !MEDIA.test(asset.path) ||
            !/^[a-f0-9]{40}$/.test(asset.gitBlobSha) ||
            !Number.isSafeInteger(asset.bytes) || asset.bytes < 0 || seen.has(asset.path)) {
            throw new Error('Invalid or duplicate inventory entry: ' + asset.path);
        }
        seen.add(asset.path);
        const oldAsset = old.get(asset.path);
        if (oldAsset?.gitBlobSha === asset.gitBlobSha && oldAsset.bytes === asset.bytes) {
            counts.unchanged++;
            return {...oldAsset};
        }
        counts[oldAsset ? 'changed' : 'added']++;
        // A replaced file does not inherit the previous file's approval.
        return {path:asset.path,gitBlobSha:asset.gitBlobSha,bytes:asset.bytes,status:'unverified',
            source:null,license:null,evidence:null,reviewer:null};
    });
    const removed = previous.filter(a => !seen.has(a.path));
    counts.removed = removed.length;
    return {assets,counts,removed};
}

function run(args) {
    if (args.length > 1 || (args[0] && !['--check','--write'].includes(args[0]))) {
        throw new Error('Usage: node scripts/sync-asset-register.mjs [--check|--write]');
    }
    const root = execFileSync('git',['rev-parse','--show-toplevel'],{encoding:'utf8'}).trim();
    const registerPath = join(root,'docs/compliance/asset-register.json');
    const register = JSON.parse(readFileSync(registerPath,'utf8'));
    const tracked = execFileSync('git',['ls-files','-z','--','wwwroot'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024})
        .split('\0').filter(p => p && MEDIA.test(p));
    const inventory = tracked.map(path => {
        const file = join(root,path);
        if (!lstatSync(file).isFile()) throw new Error('Not a regular asset file: ' + path);
        const bytes = readFileSync(file);
        return {path,gitBlobSha:gitBlobSha(bytes),bytes:bytes.length};
    });
    const result = reconcileAssets(register.assets,inventory);
    console.log(JSON.stringify({total:result.assets.length,...result.counts,removed:result.removed.map(a=>a.path)}));
    const next = {...register,assets:result.assets};
    if (args[0] === '--write') {
        writeFileSync(registerPath,JSON.stringify(next,null,2)+'\n');
    } else if (JSON.stringify(register) !== JSON.stringify(next)) {
        console.error('Asset register is stale. Review the changes, run --write, and commit the updated register.');
        process.exitCode = 1;
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
    try { run(process.argv.slice(2)); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
}
