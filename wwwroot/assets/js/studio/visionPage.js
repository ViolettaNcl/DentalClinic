import {makeSyntheticImage,thresholdMask,segmentationMetrics} from './visionModel.js';
export function installVisionLab(){
  const $=id=>document.getElementById(id);
  const threshold=$('vision-threshold'),noise=$('vision-noise');
  if(!threshold||!noise)return;
  let cachedNoise=-1,sample;
  const render=(canvas,values,mask=false)=>{
    let ctx;try{ctx=canvas.getContext('2d');}catch{}
    if(!ctx)return false;
    const rgba=ctx.createImageData(canvas.width,canvas.height);
    for(let i=0;i<values.length;i++){
      const idx=i*4,v=values[i];
      if(mask){rgba.data[idx]=v?30:12;rgba.data[idx+1]=v?194:38;rgba.data[idx+2]=v?155:36;}
      else rgba.data[idx]=rgba.data[idx+1]=rgba.data[idx+2]=v;
      rgba.data[idx+3]=255;
    }
    ctx.putImageData(rgba,0,0);return true;
  };
  function update(){
    if(cachedNoise!==Number(noise.value)){cachedNoise=Number(noise.value);sample=makeSyntheticImage(cachedNoise);}
    const prediction=thresholdMask(sample.pixels,Number(threshold.value)),metrics=segmentationMetrics(sample.truth,prediction);
    const ok=[render($('vision-source'),sample.pixels),render($('vision-truth'),sample.truth,true),render($('vision-predicted'),prediction,true)].every(Boolean);
    $('vision-fallback').hidden=ok;$('vision-value').value=threshold.value;
    for(const key of ['iou','dice','precision','recall'])$('vision-'+key).textContent=metrics[key]===null?'—':(metrics[key]*100).toFixed(1)+'%';
  }
  threshold.addEventListener('input',update);noise.addEventListener('input',update);
  $('vision-reset').addEventListener('click',()=>{threshold.value='145';noise.value='20';update();});
  update();
}
