import {compareSegmentation} from './dentaOsModel.js';
import {phantom,predict} from './visionNeural.js';
import {TRAINED_MODEL,TRAINING_REPORT} from './visionWeights.js';
export function installVisionLab(){
 const $=id=>document.getElementById(id),threshold=$('vision-threshold'),noise=$('vision-noise');
 if(!threshold||!noise)return;
 const baselineThreshold=$('os-vision-threshold');
 let seed=9100,sample=null,key='',frame=0;
 const percent=n=>n===null?'—':(n*100).toFixed(1)+'%';
 $('vision-training-count').textContent=String(TRAINING_REPORT.trainingImages);
 $('vision-validation-count').textContent=String(TRAINING_REPORT.validation.images);
 $('vision-validation-iou').textContent=percent(TRAINING_REPORT.validation.iou);
 $('vision-validation-dice').textContent=percent(TRAINING_REPORT.validation.dice);
 const losses=$('os-vision-loss');
 if(losses)TRAINING_REPORT.losses.forEach((value,i)=>{const li=document.createElement('li');li.textContent=(i+1)+': '+value.toFixed(5);losses.append(li);});
 function render(canvas,pixels,mask){
  let ctx;try{ctx=canvas.getContext('2d');}catch{}
  if(!ctx)return false;
  const rgba=ctx.createImageData(canvas.width,canvas.height);
  for(let i=0;i<pixels.length;i++){const j=i*4,v=pixels[i],active=mask?.[i];rgba.data[j]=active?Math.round(v*.35+18):v;rgba.data[j+1]=active?Math.round(v*.46+125):v;rgba.data[j+2]=active?Math.round(v*.46+94):v;rgba.data[j+3]=255;}
  ctx.putImageData(rgba,0,0);return true;
 }
 function update(){
  const next=seed+'/'+noise.value;
  if(next!==key){sample=phantom(seed,Number(noise.value));key=next;}
  const prediction=predict(sample.pixels,TRAINED_MODEL,Number(threshold.value)/100);
  const comparison=compareSegmentation(sample,prediction,Number(baselineThreshold?.value??120));
  const metrics=comparison.neuralMetrics;
  $('vision-fallback').hidden=[render($('vision-source'),sample.pixels),render($('vision-truth'),sample.pixels,sample.truth),render($('vision-predicted'),sample.pixels,prediction)].every(Boolean);
  $('vision-value').value=threshold.value+'%';
  for(const name of ['iou','dice','precision','recall'])$('vision-'+name).textContent=percent(metrics[name]);
  if(baselineThreshold){
   $('os-vision-threshold-value').value=baselineThreshold.value;
   if(!render($('os-vision-baseline'),sample.pixels,comparison.baseline))$('vision-fallback').hidden=false;
   const rows=$('os-vision-metrics');rows.replaceChildren();
   for(const [name,label] of [['iou','IoU'],['dice','Dice'],['precision','Precision'],['recall','Recall'],['tp','TP'],['fp','FP'],['fn','FN'],['tn','TN']]){
    const row=rows.insertRow();row.insertCell().textContent=label;
    for(const result of [metrics,comparison.baselineMetrics])row.insertCell().textContent=['tp','fp','fn','tn'].includes(name)?String(result[name]):percent(result[name]);
   }
  }
 }
 function schedule(){if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{frame=0;update();});}
 threshold.addEventListener('input',schedule);noise.addEventListener('input',schedule);baselineThreshold?.addEventListener('input',schedule);
 $('vision-next').addEventListener('click',()=>{seed=seed===9199?9100:seed+1;schedule();});
 $('vision-reset').addEventListener('click',()=>{seed=9100;threshold.value='50';noise.value='20';if(baselineThreshold)baselineThreshold.value='120';schedule();});
 update();
}
