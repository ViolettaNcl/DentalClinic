// Classical segmentation of generated shapes; no medical images or uploads.
export const WIDTH=160,HEIGHT=96;
export function makeSyntheticImage(noise=20) {
  if(!Number.isFinite(noise)||noise<0||noise>60)throw new RangeError('Noise must be 0..60');
  const pixels=new Uint8Array(WIDTH*HEIGHT),truth=new Uint8Array(WIDTH*HEIGHT);
  let seed=120932;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
    let member=false,signal=35+20*Math.sin(x/12)+15*Math.cos(y/10);
    for(let i=0;i<6;i++){
      const cx=25+i*22,cy=36+Math.abs(i-2.5)*2;
      const crown=((x-cx)/9)**2+((y-cy)/15)**2;
      const root=((x-cx)/4)**2+((y-cy-19)/19)**2;
      if(crown<=1||root<=1){member=true;signal=Math.max(signal,180+25*(1-Math.min(crown,root)));}
    }
    const idx=y*WIDTH+x;
    truth[idx]=member?1:0;
    pixels[idx]=Math.max(0,Math.min(255,Math.round(signal+(rand()-.5)*2*noise)));
  }
  return {pixels,truth,width:WIDTH,height:HEIGHT};
}
export function thresholdMask(pixels,threshold) {
  if(!(pixels instanceof Uint8Array)||!Number.isInteger(threshold)||threshold<0||threshold>255)throw new RangeError('Invalid threshold or image');
  return Uint8Array.from(pixels,v=>v>=threshold?1:0);
}
export function segmentationMetrics(reference,predicted) {
  if(!(reference instanceof Uint8Array)||!(predicted instanceof Uint8Array)||!reference.length||reference.length!==predicted.length)throw new RangeError('Masks must be nonempty and equal-sized');
  let tp=0,fp=0,fn=0,tn=0;
  for(let i=0;i<reference.length;i++){
    const a=reference[i],b=predicted[i];
    if(a>1||b>1)throw new RangeError('Binary masks required');
    if(a&&b)tp++;else if(b)fp++;else if(a)fn++;else tn++;
  }
  const ratio=(n,d)=>d?n/d:null;
  return {tp,fp,fn,tn,iou:ratio(tp,tp+fp+fn),dice:ratio(2*tp,2*tp+fp+fn),precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn)};
}
