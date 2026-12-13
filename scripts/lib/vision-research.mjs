// Offline synthetic segmentation comparison. Never consumes clinical images.
import {phantom,predict} from '../../wwwroot/assets/js/studio/visionNeural.js';
export const NOISE_LEVELS=Object.freeze([0,20,40,60]);
export const HOLDOUT_SEEDS=Object.freeze(Array.from({length:12},(_,i)=>12000+i));
export const METHODS=Object.freeze(['mlp','globalThreshold','otsu']);
const METRICS=['iou','dice','precision','recall','specificity'];
const empty=()=>({tp:0,fp:0,fn:0,tn:0});
const ratio=(a,b)=>b===0?null:a/b;
function checkMask(mask){
    if(!(mask instanceof Uint8Array)||!mask.length||mask.some(x=>x!==0&&x!==1))
        throw new TypeError('Expected a nonempty binary Uint8Array mask');
}
export function confusion(truth,prediction){
    checkMask(truth);checkMask(prediction);
    if(truth.length!==prediction.length)throw new RangeError('Mask lengths differ');
    const c=empty();
    for(let i=0;i<truth.length;i++){
        if(truth[i])c[prediction[i]?'tp':'fn']++;
        else c[prediction[i]?'fp':'tn']++;
    }
    return c;
}
export function metrics(c){
    for(const k of Object.keys(empty()))if(!Number.isSafeInteger(c[k])||c[k]<0)throw new RangeError('Invalid confusion count');
    const {tp,fp,fn,tn}=c;
    return {iou:ratio(tp,tp+fp+fn),dice:ratio(2*tp,2*tp+fp+fn),
        precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),specificity:ratio(tn,tn+fp)};
}
function checkPixels(pixels){
    if(!(pixels instanceof Uint8Array)||!pixels.length)throw new TypeError('Expected nonempty Uint8Array pixels');
}
export function thresholdMask(pixels,threshold){
    checkPixels(pixels);
    if(!Number.isInteger(threshold)||threshold<0||threshold>256)throw new RangeError('Threshold must be 0..256');
    return Uint8Array.from(pixels,value=>Number(value>=threshold));
}
export function otsuThreshold(pixels){
    checkPixels(pixels);
    const hist=new Float64Array(256);
    let sum=0;
    for(const x of pixels){hist[x]++;sum+=x;}
    let n0=0,s0=0,best=-1,threshold=256;
    // t separates [0,t) from [t,256); equal scores use the lower threshold.
    for(let t=1;t<=255;t++){
        n0+=hist[t-1];s0+=(t-1)*hist[t-1];
        const n1=pixels.length-n0;
        if(!n0||!n1)continue;
        const delta=s0/n0-(sum-s0)/n1;
        const between=n0*n1*delta*delta;
        if(between>best){best=between;threshold=t;}
    }
    // Constant images have no meaningful split. Return an empty foreground.
    return threshold;
}
export function calibrateThreshold(fixtures){
    if(!Array.isArray(fixtures)||!fixtures.length)throw new TypeError('Calibration fixtures required');
    const pos=new Float64Array(256),neg=new Float64Array(256);
    let positives=0,negatives=0;
    for(const {pixels,truth} of fixtures){
        checkPixels(pixels);checkMask(truth);
        if(pixels.length!==truth.length)throw new RangeError('Calibration dimensions differ');
        for(let i=0;i<pixels.length;i++){
            if(truth[i]){pos[pixels[i]]++;positives++;}
            else{neg[pixels[i]]++;negatives++;}
        }
    }
    if(!positives||!negatives)throw new RangeError('Calibration requires both classes');
    let tp=positives,fp=negatives,best=-1,threshold=0;
    for(let t=0;t<=256;t++){
        const iou=tp/(positives+fp);
        if(iou>best){best=iou;threshold=t;}
        if(t<256){tp-=pos[t];fp-=neg[t];}
    }
    return {threshold,calibrationIou:best,calibrationPixels:positives+negatives,
        objective:'maximum pooled foreground IoU; lower threshold breaks ties'};
}
export function assertDisjointSeeds(train,calibration,holdout){
    const used=new Set();
    for(const seeds of [train,calibration,holdout]){
        if(!Array.isArray(seeds)||!seeds.length)throw new RangeError('Each split must contain seeds');
        for(const seed of seeds){
            if(!Number.isInteger(seed)||seed<0||seed>0xffffffff||used.has(seed))
                throw new RangeError('Invalid, duplicate or overlapping seed: '+seed);
            used.add(seed);
        }
    }
}
export function summarize(rows){
    if(!Array.isArray(rows)||!rows.length)throw new RangeError('Evaluation rows required');
    const total=empty();
    const sums=Object.fromEntries(METRICS.map(k=>[k,0]));
    const counts=Object.fromEntries(METRICS.map(k=>[k,0]));
    for(const row of rows){
        const m=metrics(row);
        for(const k of Object.keys(total))total[k]+=row[k];
        for(const k of METRICS)if(m[k]!==null){sums[k]+=m[k];counts[k]++;}
    }
    return {conditions:rows.length,pixels:Object.values(total).reduce((a,b)=>a+b,0),
        confusion:total,micro:metrics(total),
        macro:Object.fromEntries(METRICS.map(k=>[k,ratio(sums[k],counts[k])])),
        macroCounts:counts};
}
export function runVisionExperiment({model,trainSeeds,calibrationSeeds,
    holdoutSeeds=[...HOLDOUT_SEEDS],noiseLevels=[...NOISE_LEVELS]}){
    assertDisjointSeeds(trainSeeds,calibrationSeeds,holdoutSeeds);
    if(!Array.isArray(noiseLevels)||!noiseLevels.length||
        noiseLevels.some(n=>!Number.isInteger(n)||n<0||n>60)||
        new Set(noiseLevels).size!==noiseLevels.length)throw new RangeError('Noise levels must be unique integers 0..60');
    // Calibrate the simple supervised baseline exclusively on the existing validation split.
    // Saved MLP weights and confidence 0.5 are not changed by this experiment.
    const calibration=calibrateThreshold(calibrationSeeds.map(seed=>phantom(seed,10+seed%51)));
    const conditions=[];
    for(const noise of noiseLevels)for(const seed of holdoutSeeds){
        const {pixels,truth}=phantom(seed,noise);
        const adaptive=otsuThreshold(pixels);
        conditions.push({seed,noise,otsuThreshold:adaptive,methods:{
            mlp:confusion(truth,predict(pixels,model,.5)),
            globalThreshold:confusion(truth,thresholdMask(pixels,calibration.threshold)),
            otsu:confusion(truth,thresholdMask(pixels,adaptive))
        }});
    }
    const group=rows=>Object.fromEntries(METHODS.map(name=>[name,summarize(rows.map(row=>row.methods[name]))]));
    return {schemaVersion:1,scope:'Generated grayscale phantoms only; not clinical validation.',
        design:'Paired noise sweep: identical holdout seed at each noise level; repeated conditions are not independent patients.',
        split:{trainSeeds:[...trainSeeds],calibrationSeeds:[...calibrationSeeds],holdoutSeeds:[...holdoutSeeds],noiseLevels:[...noiseLevels]},
        calibration,mlpConfidence:.5,summary:group(conditions),
        byNoise:noiseLevels.map(noise=>({noise,methods:group(conditions.filter(row=>row.noise===noise))})),conditions};
}
