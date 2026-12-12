import test from 'node:test';
import assert from 'node:assert/strict';
import {phantom,predict,evaluate} from '../../wwwroot/assets/js/studio/visionNeural.js';
import {TRAINED_MODEL,TRAINING_REPORT} from '../../wwwroot/assets/js/studio/visionWeights.js';
test('trained neural network has disjoint validation seeds and finite weights',()=>{assert.equal(TRAINED_MODEL.w1.length,10);assert.ok(TRAINED_MODEL.w1.flat().every(Number.isFinite));assert.ok(TRAINING_REPORT.trainSeeds.every(s=>!TRAINING_REPORT.validationSeeds.includes(s)));assert.ok(TRAINING_REPORT.losses.at(-1)<TRAINING_REPORT.losses[0]);});
test('saved neural weights reproduce held-out phantom evaluation',()=>{const v=evaluate(TRAINED_MODEL,TRAINING_REPORT.validationSeeds);assert.deepEqual(v,TRAINING_REPORT.validation);assert.ok(v.iou>.60);});
test('confidence extremes and deterministic input',()=>{const s=phantom(9123,20);assert.deepEqual(s.pixels,phantom(9123,20).pixels);assert.ok(predict(s.pixels,TRAINED_MODEL,0).every(x=>x===1));assert.ok(predict(s.pixels,TRAINED_MODEL,1).every(x=>x===0));});
