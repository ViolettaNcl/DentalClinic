// Educational geometry and synthetic portfolio data. No patient data or diagnosis.
export const DENTITION = Object.freeze([18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28,48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38]);
export const DEMO_EVENTS = Object.freeze([
  Object.freeze({date:'2026-01-12',kind:'exam',tooth:null}),
  Object.freeze({date:'2026-02-08',kind:'cleaning',tooth:null}),
  Object.freeze({date:'2026-04-15',kind:'restoration',tooth:26}),
  Object.freeze({date:'2026-07-20',kind:'review',tooth:26})
]);
export const SHADES = Object.freeze(['#e4d1aa','#eadbbd','#f2e7d2','#fff9ec']);
export const ROOMS = Object.freeze([
  Object.freeze({id:'reception',x:0,y:0,w:4,h:3,capacity:4,used:2}),
  Object.freeze({id:'consult',x:4,y:0,w:3,h:3,capacity:1,used:1}),
  Object.freeze({id:'imaging',x:7,y:0,w:3,h:3,capacity:1,used:0}),
  Object.freeze({id:'waiting',x:0,y:3,w:4,h:3,capacity:6,used:3}),
  Object.freeze({id:'care',x:4,y:3,w:3,h:3,capacity:1,used:1}),
  Object.freeze({id:'sterile',x:7,y:3,w:3,h:3,capacity:2,used:1})
]);
export function toothType(n) {
  if (!DENTITION.includes(n)) throw new RangeError('Unknown FDI number');
  const i=n%10;
  return i<=2?'incisor':i===3?'canine':i<=5?'premolar':'molar';
}
export function normalizeAngle(value) {
  if (!Number.isFinite(value)) return 0;
  return ((value%360)+360)%360;
}
export function clamp(value,min,max) {
  return Number.isFinite(value)?Math.min(max,Math.max(min,value)):min;
}
// Surface of revolution with a sculpted crown and a tapered root; schematic, not anatomical scan.
export function toothMesh(type='incisor',segments=32,layer='outer') {
  if (!['incisor','canine','premolar','molar'].includes(type)) throw new RangeError('Unknown tooth type');
  if (!Number.isInteger(segments)||segments<12||segments>64) throw new RangeError('Invalid mesh resolution');
  if (!['outer','dentin','pulp'].includes(layer)) throw new RangeError('Unknown layer');
  const wide=({incisor:0.68,canine:0.60,premolar:0.79,molar:1.04})[type];
  const depth=type==='incisor'?0.65:0.9;
  const rings=[[-1.42,.015],[-1.23,.12],[-.94,.22],[-.62,.29],[-.24,.39],[.02,.52],[.18,.73],[.40,.91],[.65,1],[.89,.94],[1.04,.72],[1.12,.34],[1.15,.015]];
  const scale=layer==='outer'?1:layer==='dentin'?.76:.33;
  const verts=[];
  for(const [y,r] of rings) for(let j=0;j<segments;j++){
    const a=2*Math.PI*j/segments;
    const lobes=1+(type==='molar'?.09:.035)*Math.cos(a*(type==='molar'?4:2))*Math.max(0,y);
    const top=type==='canine'&&y>.85?.14*Math.cos(a):0;
    verts.push([Math.cos(a)*r*wide*scale*lobes,(y+top)*(layer==='pulp'?.72:layer==='dentin'?.91:1),Math.sin(a)*r*wide*depth*scale*lobes]);
  }
  const faces=[];
  for(let i=0;i<rings.length-1;i++) for(let j=0;j<segments;j++){
    const a=i*segments+j,b=i*segments+(j+1)%segments;
    faces.push({indices:[a,b,b+segments,a+segments],root:rings[i][0]<.02});
  }
  faces.push({indices:Array.from({length:segments},(_,j)=>segments-1-j),root:true});
  faces.push({indices:Array.from({length:segments},(_,j)=>(rings.length-1)*segments+j),root:false});
  return {verts,faces};
}
export function projectMesh(mesh,{yaw=20,pitch=8,zoom=1,width=480,height=360}={}) {
  const a=normalizeAngle(yaw)*Math.PI/180,b=clamp(pitch,-50,50)*Math.PI/180;
  const scale=Math.min(width,height)*.25*clamp(zoom,.65,1.35);
  const pts=mesh.verts.map(([x,y,z])=>{
    const rx=x*Math.cos(a)+z*Math.sin(a),rz=z*Math.cos(a)-x*Math.sin(a);
    const ry=y*Math.cos(b)-rz*Math.sin(b),depth=y*Math.sin(b)+rz*Math.cos(b);
    return {x:width/2+rx*scale,y:height/2-ry*scale,z:depth};
  });
  return mesh.faces.map(face=>{
    const p=face.indices.map(i=>pts[i]);
    const depth=p.reduce((s,v)=>s+v.z,0)/p.length;
    const [u,v,w]=p;
    const nx=(v.y-u.y)*(w.z-u.z)-(v.z-u.z)*(w.y-u.y);
    const ny=(v.z-u.z)*(w.x-u.x)-(v.x-u.x)*(w.z-u.z);
    const nz=(v.x-u.x)*(w.y-u.y)-(v.y-u.y)*(w.x-u.x);
    const len=Math.hypot(nx,ny,nz)||1;
    return {points:p,depth,root:face.root,light:clamp(.65+.25*(-nx+ny+nz)/len,.35,1)};
  }).sort((a,b)=>a.depth-b.depth);
}
export function roomStats(rooms=ROOMS) {
  const capacity=rooms.reduce((s,r)=>s+r.capacity,0),used=rooms.reduce((s,r)=>s+r.used,0);
  return {capacity,used,percent:capacity?Math.round(used/capacity*100):0};
}
export function demoForecast(history,horizon=7) {
  if (!Array.isArray(history)||history.length<7||history.some(v=>!Number.isFinite(v)||v<0)||!Number.isInteger(horizon)||horizon<1||horizon>30) throw new RangeError('Invalid synthetic history or horizon');
  // Transparent seven-day seasonal baseline, not a trained ML model.
  const last=history.slice(-7);
  return Array.from({length:horizon},(_,i)=>Math.round(last[i%7]));
}
export function syntheticHistory() {
  return Array.from({length:28},(_,i)=>[12,15,14,17,19,10,6][i%7]+Math.floor(i/7));
}
