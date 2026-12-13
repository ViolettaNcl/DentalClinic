import test from 'node:test';
import assert from 'node:assert/strict';
import {confusion,metrics,thresholdMask,otsuThreshold,calibrateThreshold,
    assertDisjointSeeds,summarize,runVisionExperiment} from '../../scripts/lib/vision-research.mjs';
import {TRAINED_MODEL,TRAINING_REPORT} from '../../wwwroot/assets/js/studio/visionWeights.js';
const bytes=values=>Uint8Array.from(values);

test('confusion counts and undefined ratios are explicit',()=>{
    const c=confusion(bytes([1,0,1,0]),bytes([1,1,0,0]));
    assert.deepEqual(c,{tp:1,fp:1,fn:1,tn:1});
    assert.deepEqual(metrics(c),{iou:1/3,dice:.5,precision:.5,recall:.5,specificity:.5});
    assert.deepEqual(metrics({tp:0,fp:0,fn:0,tn:4}),{iou:null,dice:null,precision:null,recall:null,specificity:1});
    assert.throws(()=>confusion(bytes([2]),bytes([0])),/binary/);
    assert.throws(()=>confusion(bytes([0]),bytes([0,1])),/lengths/);
});
test('global threshold uses calibration labels, deterministic ties and boundary values',()=>{
    const c=calibrateThreshold([{pixels:bytes([20,20,180,180]),truth:bytes([0,0,1,1])}]);
    assert.equal(c.threshold,21);assert.equal(c.calibrationIou,1);
    assert.deepEqual(thresholdMask(bytes([20,180]),c.threshold),bytes([0,1]));
    assert.deepEqual(thresholdMask(bytes([0,255]),256),bytes([0,0]));
    assert.throws(()=>calibrateThreshold([{pixels:bytes([20]),truth:bytes([1])}]),/both classes/);
});
test('Otsu is label-free and treats constant frames as empty foreground',()=>{
    const pixels=bytes([0,0,200,200]);
    assert.equal(otsuThreshold(pixels),1);
    assert.deepEqual(thresholdMask(pixels,otsuThreshold(pixels)),bytes([0,0,1,1]));
    assert.equal(otsuThreshold(bytes([40,40])),256);
    assert.throws(()=>otsuThreshold(bytes([])),/nonempty/);
});
test('split guard rejects duplicated or overlapping seeds',()=>{
    assert.doesNotThrow(()=>assertDisjointSeeds([1],[2],[3]));
    assert.throws(()=>assertDisjointSeeds([1],[2],[1]),/overlapping/);
    assert.throws(()=>assertDisjointSeeds([1,1],[2],[3]),/duplicate/);
    assert.throws(()=>assertDisjointSeeds([1],[],[3]),/seeds/);
});
test('macro is condition-weighted and pooled micro remains pixel-weighted',()=>{
    const result=summarize([{tp:1,fp:0,fn:0,tn:1},{tp:0,fp:9,fn:9,tn:0}]);
    assert.equal(result.micro.iou,1/19);
    assert.equal(result.macro.iou,.5);
    assert.equal(result.pixels,20);
    const empty=summarize([{tp:0,fp:0,fn:0,tn:1}]);
    assert.equal(empty.macro.iou,null);assert.equal(empty.macroCounts.iou,0);
});
test('paired holdout runs compare identical synthetic conditions without retraining',()=>{
    const options={model:TRAINED_MODEL,trainSeeds:TRAINING_REPORT.trainSeeds,
        calibrationSeeds:TRAINING_REPORT.validationSeeds.slice(0,2),
        holdoutSeeds:[12000,12001],noiseLevels:[0,60]};
    const before=JSON.stringify(TRAINED_MODEL);
    const report=runVisionExperiment(options);
    assert.equal(JSON.stringify(TRAINED_MODEL),before);
    assert.equal(report.conditions.length,4);assert.equal(report.byNoise.length,2);
    assert.deepEqual(report.conditions.map(row=>[row.seed,row.noise]),[[12000,0],[12001,0],[12000,60],[12001,60]]);
    for(const name of ['mlp','globalThreshold','otsu']){
        const m=report.summary[name];assert.equal(m.conditions,4);assert.equal(m.pixels,4*160*96);
        assert.equal(Object.values(m.confusion).reduce((a,b)=>a+b,0),m.pixels);
        for(const v of Object.values(m.micro))assert.ok(v===null||(v>=0&&v<=1));
    }
    assert.throws(()=>runVisionExperiment({...options,holdoutSeeds:[options.trainSeeds[0]]}),/overlapping/);
    assert.throws(()=>runVisionExperiment({...options,noiseLevels:[20,20]}),/unique/);
});

// The chart is a deterministic representation of measured metrics, not artwork.
import {renderVisionChart} from '../../scripts/render-vision-research-chart.mjs';
test('research chart validates measurements and uses an accessible full-range axis',()=>{
    const fixture={byNoise:[0,20,40,60].map(noise=>({noise,methods:{mlp:{micro:{iou:.8}},globalThreshold:{micro:{iou:.6}},otsu:{micro:{iou:.4}}}}))};
    const svg=renderVisionChart(fixture);
    assert.match(svg,/role="img" aria-labelledby="chart-title chart-desc"/);
    assert.match(svg,/Synthetic research only/);
    assert.match(svg,/80\.0%/);
    assert.doesNotMatch(svg,/NaN|undefined/);
    fixture.byNoise[0].methods.mlp.micro.iou=1.1;
    assert.throws(()=>renderVisionChart(fixture),/Invalid IoU/);
});
