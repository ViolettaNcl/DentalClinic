import test from 'node:test';
import assert from 'node:assert/strict';
import {parseStudioLaunch,simulateClinicDay,compareSegmentation,visibleDemoEvents} from '../../wwwroot/assets/js/studio/dentaOsModel.js';
import {DEMO_EVENTS} from '../../wwwroot/assets/js/studio/studioModel.js';
import {phantom,predict} from '../../wwwroot/assets/js/studio/visionNeural.js';
import {TRAINED_MODEL} from '../../wwwroot/assets/js/studio/visionWeights.js';
import {visitRows} from '../../wwwroot/assets/js/managers/patient/patientVisitTimeline.js';

test('strict Studio links allow known panels, one FDI tooth and one layer only',()=>{
 assert.deepEqual(parseStudioLaunch('?panel=anatomy&tooth=26&layer=pulp'),{panel:'anatomy',tooth:26,layer:'pulp'});
 assert.deepEqual(parseStudioLaunch('?panel=tour'),{panel:'tour',tooth:null,layer:null});
 for(const search of ['?panel=admin','?panel=vision&tooth=26','?panel=anatomy&tooth=99','?panel=anatomy&layer=javascript','?panel=anatomy&panel=twin','?panel=anatomy&url=https://evil.example','?panel=anatomy&tooth=026','?panel=anatomy&tooth=26&tooth=36'])assert.equal(parseStudioLaunch(search),null);
});
test('queue conserves visits and cannot exceed room capacity or start after close',()=>{
 for(const chairs of [1,2])for(const duration of [30,45,60])for(const visits of [6,18,30]){
  const r=simulateClinicDay({visits,chairs,duration});
  assert.equal(r.snapshots.length,41);
  for(const s of r.snapshots){
   assert.equal(s.waiting+s.completed+s.busy+s.notArrived,visits);
   assert.ok(s.busy<=chairs&&s.waiting>=0);
  }
  assert.equal(r.completed+r.unserved+r.inProgress,visits);
  assert.ok(r.utilization>=0&&r.utilization<=100);
  assert.equal(r.snapshots.at(-1).minute,600);
 }
 assert.throws(()=>simulateClinicDay({visits:999}),RangeError);
 const fast=simulateClinicDay({visits:30,chairs:2,duration:45});
 const slow=simulateClinicDay({visits:30,chairs:1,duration:45});
 assert.ok(fast.completed>=slow.completed&&fast.meanWait<=slow.meanWait);
});
test('vision baseline and trained model are evaluated on the same phantom',()=>{
 const sample=phantom(9123,20),mask=predict(sample.pixels,TRAINED_MODEL,.5),r=compareSegmentation(sample,mask,120);
 for(const m of [r.neuralMetrics,r.baselineMetrics])assert.equal(m.tp+m.tn+m.fp+m.fn,sample.pixels.length);
 assert.equal(compareSegmentation(sample,mask,0).baselineMetrics.fn,0);
 assert.equal(compareSegmentation(sample,mask,255).baseline.length,sample.truth.length);
});
test('fictional passport filter contains only events on selected FDI tooth',()=>{
 assert.equal(visibleDemoEvents(DEMO_EVENTS,26,true).length,2);
 assert.equal(visibleDemoEvents(DEMO_EVENTS,11,true).length,0);
 assert.equal(visibleDemoEvents(DEMO_EVENTS,11,false).length,4);
});
test('patient print projection omits comments, contacts, IDs and unknown statuses',()=>{
 const rows=visitRows([{id:88,comment:'private',phone:'private',doctorName:'Dr Test',appointmentDate:'2026-03-01T10:00:00',status:'completed'},
 {doctorName:'Dr A',appointmentDate:'2026-04-01T10:00:00',status:'confirmed'},{status:'invalid'}]);
 assert.equal(rows.length,2);
 assert.equal(rows[0].doctor,'Dr A');
 assert.deepEqual(Object.keys(rows[1]).sort(),['date','doctor','status']);
 assert.ok(!JSON.stringify(rows).includes('private'));
});
