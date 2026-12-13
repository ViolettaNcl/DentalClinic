import test from 'node:test';
import assert from 'node:assert/strict';
import { gitBlobSha, reconcileAssets } from '../../scripts/sync-asset-register.mjs';

const item = (name, content) => {
    const bytes=Buffer.from(content);
    return {path:'wwwroot/assets/'+name,gitBlobSha:gitBlobSha(bytes),bytes:bytes.length};
};
const verified = item => ({...item,status:'verified',source:'fixture',license:'fixture',
    evidence:'fixture evidence',reviewer:'fixture reviewer'});

test('Git blob hash includes header and byte length',()=>{
    assert.equal(gitBlobSha(Buffer.from('hello\n')),'ce013625030ba8dba906f756967f9e9ca394464a');
});
test('reconciliation preserves unchanged evidence and resets replaced content',()=>{
    const same=verified(item('a.svg','same'));
    const prior=verified(item('b.svg','old'));
    const removed=verified(item('old.png','removed'));
    const inventory=[item('c.webp','new'),item('b.svg','new'),item('a.svg','same')];
    const result=reconcileAssets([same,prior,removed],inventory);
    assert.deepEqual(result.counts,{added:1,changed:1,unchanged:1,removed:1});
    assert.deepEqual(result.assets[0],same);
    for(const entry of result.assets.slice(1)){
        assert.equal(entry.status,'unverified');
        for(const key of ['source','license','evidence','reviewer']) assert.equal(entry[key],null);
    }
    assert.deepEqual(result.removed,[removed]);
    assert.deepEqual(prior,verified(item('b.svg','old')));
});
test('reconciliation rejects ambiguous or invalid inventory',()=>{
    const valid=item('a.png','a');
    assert.throws(()=>reconcileAssets([], [valid,valid]),/duplicate/i);
    assert.throws(()=>reconcileAssets([valid,valid], []),/duplicate/i);
    assert.throws(()=>reconcileAssets([], [{...valid,path:'wwwroot/../secret.png'}]),/invalid/i);
    assert.throws(()=>reconcileAssets([], [{...valid,gitBlobSha:'bad'}]),/invalid/i);
});
