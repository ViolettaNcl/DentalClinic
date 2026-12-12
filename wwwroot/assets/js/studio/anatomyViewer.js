import {toothType} from './studioModel.js';
export const VIEWER_URL='/assets/vendor/dental-three/build/three.module.min.js';
const VENDOR='/assets/vendor/dental-three/';
const ROOT='/assets/models/dental-studio/';
export function modelFileForTooth(n){
 const type=toothType(n),lower=Math.floor(n/10)>=3;
 const prefix=lower?'mandibular_':'maxillary_';
 const suffix={incisor:'left_central_incisor',canine:lower?'left_canine':'canine',premolar:'first_premolar',molar:'first_molar'}[type];
 return prefix+suffix+'.glb';
}
export function layeredModelFileForTooth(n){
 const type=toothType(n),lower=Math.floor(n/10)>=3;
 return 'layers/tooth-'+((lower?30:10)+{incisor:1,canine:3,premolar:4,molar:6}[type])+'.glb';
}
export function tissueType(name){
 if(name.startsWith('enamel-'))return 'enamel';
 if(name.startsWith('dentin-'))return 'dentin';
 if(name.startsWith('cementum-'))return 'cementum';
 if(name.startsWith('pdl-'))return 'pdl';
 if(name.startsWith('pulp-')||name.startsWith('canal-'))return 'pulp';
 return 'other';
}
export function visibleTissue(tissue,layer){
 if(layer==='pulp')return tissue==='pulp';
 if(layer==='dentin')return tissue==='dentin'||tissue==='pulp';
 return tissue!=='pdl';
}
export function installAnatomyViewer({initial=26,translate=k=>k}={}){
 const host=document.getElementById('studio-model-host'),button=document.getElementById('studio-load-model'),error=document.getElementById('studio-model-error'),poster=document.getElementById('studio-anatomy-poster'),credit=document.getElementById('studio-model-source');
 let selected=initial,stage=null,pending=false,serial=0,layer='outer',cut=true,tissueFlags=null,view={yaw:20,pitch:8,zoom:100},currentFile='';
 if(credit)credit.href='/assets/models/dental-studio/layers/ATTRIBUTION.txt';
 async function makeStage(){
  const [T,{GLTFLoader},{OrbitControls},{MeshoptDecoder}]=await Promise.all([
   import(VIEWER_URL),
   import(VENDOR+'examples/jsm/loaders/GLTFLoader.js'),
   import(VENDOR+'examples/jsm/controls/OrbitControls.js'),
   import(VENDOR+'examples/jsm/libs/meshopt_decoder.module.js')
  ]);
  await MeshoptDecoder.ready;
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setClearColor(0x000000,0);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;renderer.localClippingEnabled=true;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,60);
  camera.position.set(1.2,.3,5.5);
  const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,0,0);orbit.enablePan=false;orbit.minDistance=2.6;orbit.maxDistance=9;orbit.enableDamping=false;
  renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label',translate('realModel'));
  renderer.domElement.style.touchAction='none';
  host.replaceChildren(renderer.domElement);
  scene.add(new T.HemisphereLight(0xfffaf0,0x446c6c,2.1));
  for(const [color,power,x,y,z] of [[0xfff0d7,3.8,3,5,5],[0xa8efff,2,-4,2,2],[0xffd0a6,2.5,0,3,-4]]){
   const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light);
  }
  const pivot=new T.Group();scene.add(pivot);
  const plane=new T.Plane(new T.Vector3(0,0,-1),.08);
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  let object=null;
  const render=()=>renderer.render(scene,camera);
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();};
  const observer=new ResizeObserver(resize);observer.observe(host);orbit.addEventListener('change',render);
  function setView(v){
   const phi=(82-Math.max(-50,Math.min(50,v.pitch)))*Math.PI/180,theta=v.yaw*Math.PI/180;
   const radius=5.6*100/Math.max(65,Math.min(135,v.zoom));
   camera.position.setFromSphericalCoords(radius,phi,theta);orbit.target.set(0,0,0);orbit.update();render();
  }
  const colors={enamel:0xfff7e6,dentin:0xe9b97b,cementum:0xd9c4a0,pulp:0xd94e42,pdl:0xc2a58a,other:0xece7da};
  function applyLayers(which,section,flags=tissueFlags){
   if(!object)return;
   object.traverse(m=>{if(!m.isMesh)return;m.visible=flags?Boolean(flags[m.userData.tissue]):visibleTissue(m.userData.tissue,which);m.material.clippingPlanes=section&&(flags?flags.enamel||flags.dentin||flags.cementum:which!=='pulp')?[plane]:[];m.material.needsUpdate=true;});
   const visible=new Set();object.traverse(m=>{if(m.isMesh&&m.visible)visible.add(m.userData.tissue);});
   host.dataset.visibleTissues=[...visible].sort().join(',');
   host.dataset.cutaway=String(section);
   render();
  }
  function disposeTree(root){root.traverse(m=>{if(!m.isMesh)return;m.geometry?.dispose();if(Array.isArray(m.material))m.material.forEach(x=>x.dispose());else m.material?.dispose();});}
  async function load(n,request){
   const gltf=await loader.loadAsync(ROOT+layeredModelFileForTooth(n));
   if(request!==serial){disposeTree(gltf.scene);return false;}
   const next=gltf.scene;const bounds=new T.Box3().setFromObject(next),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
   if(!Number.isFinite(size.length())||Math.max(size.x,size.y,size.z)<=0)throw Error('Empty model');
   const group=new T.Group();next.position.sub(center);group.add(next);
   if(Math.floor(n/10)<3)group.rotation.z=Math.PI;
   group.scale.setScalar(2.65/Math.max(size.x,size.y,size.z));
   group.traverse(m=>{if(!m.isMesh)return;
    const tissue=tissueType(m.name);m.userData.tissue=tissue;
    if(Array.isArray(m.material))m.material.forEach(x=>x.dispose());else m.material?.dispose();
    m.material=new T.MeshPhysicalMaterial({color:colors[tissue],roughness:tissue==='enamel'?.24:.48,metalness:0,clearcoat:tissue==='enamel'?.65:.12,clearcoatRoughness:.2,side:T.DoubleSide});
   });
   if(object){pivot.remove(object);disposeTree(object);}object=group;pivot.add(object);
   applyLayers(layer,cut);setView(view);resize();return true;
  }
  renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();host.dataset.modelState='error';host.hidden=true;poster.hidden=false;error.hidden=false;button.hidden=false;button.disabled=false;stage=null;currentFile='';observer.disconnect();orbit.dispose();renderer.dispose();});
  renderer.domElement.addEventListener('keydown',e=>{const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(!delta)return;e.preventDefault();view={...view,yaw:(view.yaw+delta[0]+360)%360,pitch:Math.max(-50,Math.min(50,view.pitch+delta[1]))};setView(view);});
  return {load,setView,applyLayers,resize};
 }
 async function start(){
  if(pending||(stage&&currentFile===layeredModelFileForTooth(selected)))return;
  pending=true;host.dataset.modelState='loading';button.disabled=true;error.hidden=true;
  try{
   if(!stage)stage=await makeStage();
   const request=++serial,n=selected;
   const ok=await stage.load(n,request);
   if(ok){currentFile=layeredModelFileForTooth(n);host.dataset.modelFile=currentFile;host.dataset.modelState='ready';host.hidden=false;poster.hidden=true;button.hidden=true;stage.resize();}
  }catch(e){console.warn('[Dental Studio] local 3D viewer:',e);host.dataset.modelState='error';host.hidden=true;poster.hidden=false;error.hidden=false;button.hidden=false;currentFile='';}
  finally{pending=false;button.disabled=false;if(stage&&currentFile&&currentFile!==layeredModelFileForTooth(selected))start();}
 }
 button.addEventListener('click',start);
 function select(n){selected=n;if(stage&&currentFile===layeredModelFileForTooth(n))return;if(stage&&!pending)start();}
 function setView(v){view={...view,...v};stage?.setView(view);}
 function setLayer(which,section=cut){layer=which;cut=section;tissueFlags=null;stage?.applyLayers(layer,cut);}
 function setTissues(flags,section=cut){tissueFlags={...flags};cut=section;stage?.applyLayers(layer,cut,tissueFlags);}
 const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();start();}},{rootMargin:'160px'});
 observer.observe(poster);
 return {select,setView,setLayer,setTissues,start};
}
