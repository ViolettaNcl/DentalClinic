// Small supervised MLP for segmentation of procedurally generated dental-like phantoms.
// Not a clinical model. Training and validation use disjoint deterministic seeds.
export const WIDTH=160, HEIGHT=96, FEATURES=5, HIDDEN=10;
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sigmoid=x=>1/(1+Math.exp(-clamp(x,-35,35)));
export function phantom(seed=9001,noise=20){
 if(!Number.isInteger(seed)||!Number.isFinite(noise)||noise<0||noise>60)throw new RangeError('Invalid phantom parameters');
 const random=rng(seed),pixels=new Uint8Array(WIDTH*HEIGHT),truth=new Uint8Array(pixels.length);
 const teeth=Array.from({length:6},(_,i)=>({x:24+i*22+(random()-.5)*5,y:32+Math.abs(i-2.5)*3+(random()-.5)*6,w:7+random()*3,h:12+random()*4,root:12+random()*8,tilt:(random()-.5)*.24}));
 const phase=random()*6, gain=.8+random()*.4;
 for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
   const k=y*WIDTH+x;let inside=false,signal=45+24*Math.sin(x*.06+phase)+18*Math.cos(y*.15)+22*Math.exp(-(((y-69)/14)**2));
   for(const t of teeth){
     const dy=y-t.y,dx=x-t.x-dy*t.tilt,c=(dx/t.w)**2+(dy/t.h)**2;
     const r1=((dx+2.6)/(t.w*.34))**2+((dy-t.h*.8)/t.root)**2;
     const r2=((dx-2.6)/(t.w*.34))**2+((dy-t.h*.8)/t.root)**2;
     const d=Math.min(c,r1,r2);
     if(d<=1){inside=true;const rim=25*Math.exp(-(((d-.77)/.23)**2));const core=24*Math.exp(-((dx/2.5)**2))*Math.exp(-(((dy-5)/17)**2));signal=Math.max(signal,110+55*(1-d)+rim-core+12*Math.sin(dx*1.1+phase));}
   }
   truth[k]=inside?1:0;pixels[k]=Math.round(clamp(signal*gain+(random()-.5)*2*noise,0,255));
 }
 return {pixels,truth,width:WIDTH,height:HEIGHT};
}
export function featureAt(pixels,i){
 const x=i%WIDTH,y=Math.floor(i/WIDTH);
 const at=(dx,dy)=>pixels[clamp(y+dy,0,HEIGHT-1)*WIDTH+clamp(x+dx,0,WIDTH-1)]/255;
 const c=at(0,0),near=(at(-1,0)+at(1,0)+at(0,-1)+at(0,1))/4;
 const wide=(at(-3,0)+at(3,0)+at(0,-3)+at(0,3))/4;
 const diag=(at(-2,-2)+at(-2,2)+at(2,-2)+at(2,2))/4;
 return [c,near,wide,diag,Math.abs(c-near)];
}
function forward(f,m){
 const h=m.w1.map((row,j)=>Math.tanh(m.b1[j]+row.reduce((s,w,k)=>s+w*f[k],0)));
 return {h,p:sigmoid(m.b2+h.reduce((s,v,j)=>s+v*m.w2[j],0))};
}
export function train({epochs=12,trainSeeds=Array.from({length:48},(_,i)=>1000+i)}={}){
 const random=rng(7319),m={w1:Array.from({length:HIDDEN},()=>Array.from({length:FEATURES},()=> (random()-.5)*.6)),b1:Array(HIDDEN).fill(0),w2:Array.from({length:HIDDEN},()=> (random()-.5)*.6),b2:0};
 const samples=[];
 for(const seed of trainSeeds){const s=phantom(seed,10+seed%51);for(let n=0;n<800;n++){const i=Math.floor(random()*s.pixels.length);samples.push([featureAt(s.pixels,i),s.truth[i]]);}}
 const losses=[];
 for(let e=0;e<epochs;e++){
  let loss=0;for(let i=samples.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[samples[i],samples[j]]=[samples[j],samples[i]];}
  const lr=.045/(1+e*.12);
  for(const [f,y] of samples){const {h,p}=forward(f,m),delta=(p-y)*(y?1.8:1);
   loss-=y*Math.log(Math.max(p,1e-8))+(1-y)*Math.log(Math.max(1-p,1e-8));
   for(let j=0;j<HIDDEN;j++){const dh=delta*m.w2[j]*(1-h[j]*h[j]);m.w2[j]-=lr*delta*h[j];m.b1[j]-=lr*dh;for(let k=0;k<FEATURES;k++)m.w1[j][k]-=lr*dh*f[k];}m.b2-=lr*delta;
  }losses.push(loss/samples.length);
 }
 return {model:m,losses,trainingPixels:samples.length,trainSeeds};
}
export function predict(pixels,model,confidence=.5){
 if(!(pixels instanceof Uint8Array)||pixels.length!==WIDTH*HEIGHT||!Number.isFinite(confidence)||confidence<0||confidence>1)throw new RangeError('Invalid inference input');
 return Uint8Array.from(pixels,(_,i)=>forward(featureAt(pixels,i),model).p>=confidence?1:0);
}
export function evaluate(model,seeds=Array.from({length:12},(_,i)=>9000+i)){
 let tp=0,fp=0,fn=0,tn=0;
 for(const seed of seeds){const s=phantom(seed,10+seed%51),p=predict(s.pixels,model);for(let i=0;i<p.length;i++){if(s.truth[i]&&p[i])tp++;else if(p[i])fp++;else if(s.truth[i])fn++;else tn++;}}
 return {images:seeds.length,pixels:tp+fp+fn+tn,tp,fp,fn,tn,iou:tp/(tp+fp+fn),dice:2*tp/(2*tp+fp+fn),precision:tp/(tp+fp),recall:tp/(tp+fn)};
}
