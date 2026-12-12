import {toothType} from './studioModel.js';
export const VIEWER_URL='https://cdn.jsdelivr.net/npm/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
const ROOT='/assets/models/dental-studio/';
export function modelFileForTooth(n){
 const type=toothType(n),lower=Math.floor(n/10)>=3;
 const prefix=lower?'mandibular_':'maxillary_';
 const suffix={incisor:'left_central_incisor',canine:lower?'left_canine':'canine',premolar:'first_premolar',molar:'first_molar'}[type];
 return prefix+suffix+'.glb';
}
export function installAnatomyViewer({initial=26,translate=k=>k}={}){
 const host=document.getElementById('studio-model-host'),button=document.getElementById('studio-load-model'),error=document.getElementById('studio-model-error'),credit=document.getElementById('studio-model-source');
 let selected=initial,viewer=null,pending=false,metadata=null;
 async function source(){if(!metadata){try{const r=await fetch(ROOT+'manifest.json');if(r.ok)metadata=await r.json();}catch{}}if(metadata){const match=metadata.models.find(m=>m.file===modelFileForTooth(selected));if(match)credit.href=match.source;}}
 function select(n){selected=n;if(viewer){const src=ROOT+modelFileForTooth(n);viewer.alt=translate('tooth')+' '+n+' · '+translate(toothType(n));if(viewer.getAttribute('src')!==src)viewer.setAttribute('src',src);}source();}
 button.addEventListener('click',async()=>{
  if(pending||viewer)return;pending=true;button.disabled=true;error.hidden=true;
  let timeout;
  try{
   await Promise.race([import(VIEWER_URL),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(new Error('viewer timeout')),15000);})]);
   if(!customElements.get('model-viewer'))throw new Error('viewer missing');
   viewer=document.createElement('model-viewer');viewer.setAttribute('camera-controls','');viewer.setAttribute('touch-action','pan-y');viewer.setAttribute('interaction-prompt','none');viewer.setAttribute('shadow-intensity','1');viewer.setAttribute('exposure','1.05');viewer.setAttribute('camera-orbit','35deg 75deg 105%');viewer.setAttribute('loading','eager');viewer.addEventListener('error',()=>{host.hidden=true;error.hidden=false;button.hidden=false;button.disabled=false;viewer.remove();viewer=null;});viewer.addEventListener('load',()=>{error.hidden=true;});host.append(viewer);host.hidden=false;button.hidden=true;select(selected);
  }catch{error.hidden=false;button.disabled=false;}finally{clearTimeout(timeout);pending=false;}
 });
 return {select};
}
