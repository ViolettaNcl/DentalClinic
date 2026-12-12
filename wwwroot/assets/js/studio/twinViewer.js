// Local Three.js conceptual room scene, independent of the generated illustrations.
import {ROOMS} from './studioModel.js';
const V='/assets/vendor/dental-three/';
export async function createTwin(host,onRoom){
 const [T,{OrbitControls}]=await Promise.all([import(V+'build/three.module.min.js'),import(V+'examples/jsm/controls/OrbitControls.js')]);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0x072e29);renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,80);
 camera.position.set(13,15,16);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(5,0,3);orbit.minDistance=7;orbit.maxDistance=30;orbit.maxPolarAngle=Math.PI*.48;orbit.enablePan=false;orbit.update();
 scene.add(new T.HemisphereLight(0xfff5df,0x36675f,2.4));
 const sun=new T.DirectionalLight(0xffe6bc,3.2);sun.position.set(-5,12,8);scene.add(sun);
 const fill=new T.DirectionalLight(0x98f1e2,1.5);fill.position.set(12,5,-5);scene.add(fill);
 const mat=(color,roughness=.65)=>new T.MeshStandardMaterial({color,roughness});
 const ivory=mat(0xece7d4),gold=mat(0xc9a16a,.36),wall=mat(0xa6c8b7),teal=mat(0x157769,.38),dark=mat(0x174c43),screen=mat(0x172b2b),metal=mat(0xc0c9bd,.3),glass=new T.MeshStandardMaterial({color:0x9bd5c3,transparent:true,opacity:.35,roughness:.2,depthWrite:false});
 const targets=[],floors=new Map();
 function box(parent,w,h,d,x,y,z,material){const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
 function cyl(parent,r1,r2,h,x,y,z,material){const m=new T.Mesh(new T.CylinderGeometry(r1,r2,h,20),material);m.position.set(x,y,z);parent.add(m);return m;}
 function plant(g,x,z){cyl(g,.13,.11,.34,x,.17,z,gold);for(let i=0;i<5;i++){const m=new T.Mesh(new T.SphereGeometry(.19,10,8),teal);m.scale.set(.55,1.4,.55);m.position.set(x+.12*Math.cos(i*1.26),.46,z+.12*Math.sin(i*1.26));g.add(m);}}
 function cabinet(g,x,z){box(g,.7,.65,.38,x,.33,z,ivory);box(g,.74,.07,.43,x,.68,z,gold);for(let i=0;i<3;i++)box(g,.34,.026,.03,x,.15+i*.17,z+.205,metal);}
 function chair(g,x,z){cyl(g,.34,.42,.18,x,.09,z,metal);box(g,.34,.39,.45,x,.31,z,ivory);box(g,.69,.19,1.05,x,.58,z,teal);const back=box(g,.69,.17,.81,x,.89,z-.62,teal);back.rotation.x=-.48;box(g,.45,.17,.24,x,1.09,z-1.0,teal);for(const dx of [-.4,.4])box(g,.12,.15,.57,x+dx,.78,z,dark);cyl(g,.035,.035,1.6,x+.75,.8,z-.65,metal);box(g,.7,.05,.06,x+.45,1.58,z-.65,metal);box(g,.26,.12,.35,x+.13,1.55,z-.65,ivory);box(g,.32,.5,.05,x+.85,1.1,z+.2,screen);}
 box(scene,10.5,.3,6.5,5,-.22,3,gold);
 for(const r of ROOMS){
  const g=new T.Group();g.position.set(r.x,0,r.y);scene.add(g);
  const floor=box(g,r.w-.04,.12,r.h-.04,r.w/2,-.03,r.h/2,mat(0xe6dfc9));floor.userData.room=r.id;targets.push(floor);floors.set(r.id,floor);
  for(let x=.35;x<r.w;x+=.65)box(g,.012,.008,r.h-.08,x,.034,r.h/2,metal);
  for(let z=.35;z<r.h;z+=.65)box(g,r.w-.08,.008,.012,r.w/2,.034,z,metal);
  box(g,r.w,.9,.09,r.w/2,.45,.04,wall);box(g,.08,.9,r.h,.04,.45,r.h/2,glass);
  box(g,r.w,.055,.12,r.w/2,.93,.04,gold);box(g,.12,.055,r.h,.04,.93,r.h/2,gold);
  if(r.id==='care'){chair(g,r.w/2,1.55);cabinet(g,r.w-.52,.46);}
  else if(r.id==='imaging'){box(g,.85,.08,.85,r.w/2,.07,1.3,metal);box(g,.23,1.42,.35,r.w/2-.38,.75,1.3,ivory);box(g,.93,.24,.35,r.w/2,1.49,1.3,ivory);box(g,.2,1.1,.35,r.w/2+.38,.94,1.3,ivory);cabinet(g,r.w-.55,.48);}
  else if(r.id==='waiting'){box(g,2.1,.3,.63,1.5,.25,.6,ivory);box(g,2.1,.55,.18,1.5,.49,.3,ivory);for(const x of [.5,2.5])box(g,.18,.46,.66,x,.36,.6,ivory);cyl(g,.43,.43,.09,1.5,.42,1.7,gold);cyl(g,.12,.24,.4,1.5,.2,1.7,metal);plant(g,3.42,.5);}
  else if(r.id==='reception'){box(g,2.4,.85,.6,2,.43,1.4,ivory);box(g,2.5,.08,.68,2,.88,1.4,gold);for(const x of [1.35,2.65])box(g,.38,.28,.05,x,1.06,1.4,screen);plant(g,.45,.5);}
  else if(r.id==='consult'){box(g,1.4,.08,.8,1.5,.76,1.4,ivory);for(const x of [1,2])box(g,.1,.76,.1,x,.38,1.4,gold);for(const z of [.6,2.15]){box(g,.54,.11,.48,1.5,.43,z,teal);box(g,.54,.48,.1,1.5,.69,z+(z<1?-1:1)*.25,teal);}plant(g,.4,.45);}
  else{for(const x of [.55,1.35,2.15])cabinet(g,x,.45);box(g,.7,.5,.55,1.5,.29,1.7,metal);}
  // Invisible room-volume targets allow picking furniture-covered areas too.
  const hit=box(g,r.w-.07,.04,r.h-.07,r.w/2,1.85,r.h/2,new T.MeshBasicMaterial({visible:false}));hit.userData.room=r.id;targets.push(hit);
 }
 const render=()=>{if(host.hidden||!host.clientWidth||!host.clientHeight)return;renderer.render(scene,camera);};
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);render();}
 const ro=new ResizeObserver(resize);ro.observe(host);orbit.addEventListener('change',render);
 host.replaceChildren(renderer.domElement);renderer.domElement.setAttribute('aria-label','Conceptual interactive clinic model');renderer.domElement.style.touchAction='none';renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('role','img');
 let down=null,frame=0,auto=false,disposed=false;
 renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
 renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return;}down=null;const b=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);const hit=ray.intersectObjects(targets,false)[0];if(hit)onRoom(hit.object.userData.room);});
 function select(id){for(const [key,floor] of floors)floor.material.color.setHex(key===id?0xf0bd73:0xe6dfc9);render();}
 function spin(){if(disposed||!auto||host.hidden){frame=0;return;}orbit.autoRotate=true;orbit.autoRotateSpeed=.8;orbit.update();render();frame=requestAnimationFrame(spin);}
 function setAuto(value){auto=Boolean(value)&&!matchMedia('(prefers-reduced-motion: reduce)').matches;orbit.autoRotate=false;if(frame)cancelAnimationFrame(frame);frame=0;if(auto)spin();}
 function reset(){camera.position.set(13,15,16);orbit.target.set(5,0,3);orbit.update();render();}
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();setAuto(false);host.dispatchEvent(new Event('twin-context-lost'));});
 renderer.domElement.addEventListener('keydown',e=>{const direction={ArrowLeft:-1,ArrowRight:1}[e.key];if(!direction)return;e.preventDefault();const delta=camera.position.clone().sub(orbit.target);delta.applyAxisAngle(new T.Vector3(0,1,0),direction*Math.PI/12);camera.position.copy(orbit.target).add(delta);orbit.update();render();});
 resize();return {select,resize,setAuto,reset};
}
