// Public, deterministic lab utilities. Never receive patient data or execute model output.
import {DENTITION} from './studioModel.js';
import {thresholdMask,segmentationMetrics} from './visionModel.js';

const PANELS = new Set(['anatomy','passport','twin','analytics','vision','tour']);
const LAYERS = new Set(['outer','dentin','pulp']);
export function parseStudioLaunch(search) {
    const params = new URLSearchParams(search);
    if ([...params.keys()].some(k => !['panel','tooth','layer'].includes(k))
        || ['panel','tooth','layer'].some(k => params.getAll(k).length > 1)) return null;
    const panel = params.get('panel');
    if (!PANELS.has(panel)) return null;
    const raw = params.get('tooth'), layer = params.get('layer');
    if ((raw !== null || layer !== null) && panel !== 'anatomy') return null;
    const tooth = raw === null ? null : Number(raw);
    if (raw !== null && (!/^[1-4][1-8]$/.test(raw) || !DENTITION.includes(tooth))) return null;
    if (layer !== null && !LAYERS.has(layer)) return null;
    return {panel,tooth,layer};
}

// Two modeled treatment places, one queue, FIFO. Every slot is a 15-minute
// simulation step; generated arrivals are evenly distributed with a morning peak.
export function simulateClinicDay({visits=18,chairs=2,duration=45}={}) {
    if (!Number.isInteger(visits)||visits<6||visits>30||![1,2].includes(chairs)||![30,45,60].includes(duration))
        throw new RangeError('Invalid clinic simulation parameters');
    const totalMinutes=600,serviceSteps=duration/15,steps=40;
    const arrivals=Array.from({length:visits},(_,i)=>Math.min(steps-1,Math.floor((i/visits)**1.35*steps)));
    const queue=[],occupied=Array(chairs).fill(null),snapshots=[];
    let next=0,completed=0,served=0,waitingMinutes=0,peakQueue=0,busySteps=0;
    for(let step=0;step<=steps;step++){
        for(let i=0;i<chairs;i++){
            if(occupied[i]!==null && occupied[i]<=step){occupied[i]=null;completed++;}
        }
        while(next<arrivals.length && arrivals[next]===step){queue.push(step);next++;}
        // At closing, finish already completed visits, but do not start a new one.
        if(step<steps){
            for(let i=0;i<chairs&&queue.length;i++){
                if(occupied[i]===null){
                    waitingMinutes+=(step-queue.shift())*15;
                    occupied[i]=step+serviceSteps;served++;
                }
            }
        }
        const busy=occupied.filter(v=>v!==null).length;
        peakQueue=Math.max(peakQueue,queue.length);
        if(step<steps)busySteps+=busy;
        snapshots.push({minute:step*15,arrived:next,completed,waiting:queue.length,busy,
            rooms:occupied.map(v=>v!==null),notArrived:visits-next});
    }
    const last=snapshots.at(-1);
    return {snapshots,visits,chairs,duration,totalMinutes,completed:last.completed,
        unserved:last.waiting,inProgress:last.busy,peakQueue,
        meanWait:served?Math.round(waitingMinutes/served):0,utilization:Math.round(busySteps/(steps*chairs)*100)};
}

export function compareSegmentation(sample, neuralMask, threshold) {
    if (!sample || !(sample.pixels instanceof Uint8Array)||!(sample.truth instanceof Uint8Array)) throw new TypeError('Invalid synthetic sample');
    const baseline=thresholdMask(sample.pixels,threshold);
    return {baseline,neuralMetrics:segmentationMetrics(sample.truth,neuralMask),baselineMetrics:segmentationMetrics(sample.truth,baseline)};
}

export function visibleDemoEvents(events,tooth,onlySelected) {
    if (!Array.isArray(events)||!DENTITION.includes(tooth)) throw new TypeError('Invalid demo history');
    return events.filter(e=>!onlySelected||e.tooth===tooth).slice().sort((a,b)=>a.date.localeCompare(b.date));
}
