import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import assert from 'node:assert/strict';
import {TRAINED_MODEL,TRAINING_REPORT} from '../wwwroot/assets/js/studio/visionWeights.js';
import {runVisionExperiment} from './lib/vision-research.mjs';

export function buildReport(){
    const report=runVisionExperiment({model:TRAINED_MODEL,
        trainSeeds:TRAINING_REPORT.trainSeeds,calibrationSeeds:TRAINING_REPORT.validationSeeds});
    return {...report,modelSha256:createHash('sha256').update(JSON.stringify(TRAINED_MODEL)).digest('hex')};
}
function main(args){
    const {values}=parseArgs({args,strict:true,allowPositionals:false,options:{
        output:{type:'string'},check:{type:'string'},help:{type:'boolean',default:false}
    }});
    if(values.help){console.log('Usage: node scripts/evaluate-dental-vision.mjs [--output path | --check path]');return;}
    if(values.output&&values.check)throw new Error('Choose --output or --check');
    const report=buildReport();
    if(values.check){
        assert.deepEqual(report,JSON.parse(readFileSync(values.check,'utf8')));
        console.log('Reproduced held-out synthetic research report: '+report.modelSha256);
    }else if(values.output){
        writeFileSync(values.output,JSON.stringify(report,null,2)+'\n');
        console.log(JSON.stringify({modelSha256:report.modelSha256,calibration:report.calibration,summary:report.summary},null,2));
    }else console.log(JSON.stringify(report,null,2));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
    try{main(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
}
