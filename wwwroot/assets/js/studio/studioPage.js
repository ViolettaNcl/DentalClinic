import {getLang,onLanguageChange} from '../core/i18n.js';
import {DENTITION,DEMO_EVENTS,ROOMS,toothType,toothMesh,projectMesh,roomStats,syntheticHistory} from './studioModel.js';
import {studioText} from './studioLocales.js';
import {installVisionLab} from './visionPage.js';
import {installAnatomyViewer} from './anatomyViewer.js';
import {fitBookingModel,predictBookings,validateBookings} from './bookingML.js';
import {createTwin} from './twinViewer.js';
import {installDentaOs} from './dentaOsPage.js';
import {visibleDemoEvents} from './dentaOsModel.js';
import {osText} from '../core/dentaOsLocales.js';
let twinScene=null;
const $=id=>document.getElementById(id);
const tr=k=>studioText(getLang(),k);
const svgNS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},parent){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e;}
let selected=26,room=ROOMS[0],mesh=null,meshKey='',anatomyViewer=null;
const controls={yaw:$('studio-yaw'),pitch:$('studio-pitch'),zoom:$('studio-zoom'),layer:$('studio-layer')};
function selectTooth(number){if(!DENTITION.includes(number))return;selected=number;const dropdown=$('studio-tooth-select');if(dropdown)dropdown.value=String(number);renderSelection();renderTimeline();drawTooth();anatomyViewer?.select(number);}
function renderSelection(){
  document.querySelectorAll('.studio-teeth button').forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.tooth)===selected));b.setAttribute('aria-label',tr('tooth')+' '+b.dataset.tooth);});
  $('studio-tooth-label').textContent=tr('tooth')+' '+selected+' · '+tr(toothType(selected))+' · '+tr(controls.layer.value);
  $('studio-passport-selection').textContent=tr('selected')+': '+selected+' · '+tr(toothType(selected));
  document.querySelectorAll('#studio-timeline li').forEach(li=>li.dataset.selected=String(Number(li.dataset.tooth)===selected));
}
function initTeeth(id,passport=false){const root=$(id);root.setAttribute('role','group');root.setAttribute('aria-label',tr('chartLabel'));for(const n of DENTITION){
  const button=document.createElement('button');button.type='button';button.textContent=String(n);if(passport){const glyph=document.createElement('span');glyph.className='studio-tooth-glyph type-'+toothType(n);glyph.setAttribute('aria-hidden','true');button.prepend(glyph);}button.dataset.tooth=String(n);
  if(passport&&DEMO_EVENTS.some(e=>e.tooth===n))button.dataset.demoEvent='true';
  button.addEventListener('click',()=>selectTooth(n));root.append(button);
}}
function drawTooth(){
  const canvas=$('studio-tooth');let ctx;
  try{ctx=canvas.getContext('2d');}catch{}
  if(!ctx){canvas.hidden=true;$('studio-canvas-fallback').hidden=false;return;}
  const key=toothType(selected)+'/'+controls.layer.value;
  if(key!==meshKey){mesh=toothMesh(toothType(selected),40,controls.layer.value);meshKey=key;}
  const faces=projectMesh(mesh,{yaw:Number(controls.yaw.value),pitch:Number(controls.pitch.value),zoom:Number(controls.zoom.value)/100,width:canvas.width,height:canvas.height});
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='rgba(0,0,0,.18)';ctx.beginPath();ctx.ellipse(canvas.width/2,canvas.height*.91,canvas.width*.19,15,0,0,Math.PI*2);ctx.fill();
  for(const face of faces){
    const base=controls.layer.value==='pulp'?[235,124,130]:controls.layer.value==='dentin'?[245,194,118]:face.root?[226,208,176]:[248,249,239];
    ctx.fillStyle='rgb('+base.map(c=>Math.round(c*face.light)).join(',')+')';
    ctx.beginPath();face.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.6;ctx.stroke();
  }
}
function renderTimeline(){
  const root=$('studio-timeline');root.replaceChildren();
  const events=visibleDemoEvents(DEMO_EVENTS,selected,$('os-passport-filter')?.checked===true);
  if(!events.length){const li=document.createElement('li');li.textContent=osText(getLang(),'emptyEvents');root.append(li);}
  for(const event of events){const li=document.createElement('li');li.dataset.tooth=event.tooth??'';const date=document.createElement('time');date.dateTime=event.date;date.textContent=new Intl.DateTimeFormat(getLang(),{dateStyle:'medium',timeZone:'UTC'}).format(new Date(event.date+'T12:00:00Z'));const title=document.createElement('strong');title.textContent=tr(event.kind)+(event.tooth?' · '+tr('tooth')+' '+event.tooth:'');li.append(date,title);root.append(li);}
}
const iso=(x,y,z=0)=>[235+(x-y)*33,76+(x+y)*17-z*38];
const polygon=(root,points,attrs)=>svg('polygon',{points:points.map(p=>p.join(',')).join(' '),...attrs},root);
function renderRooms(){
  twinScene?.select(room.id);
  const plan=$('studio-floorplan');plan.replaceChildren();
  const defs=svg('defs',{},plan);
  const grad=svg('linearGradient',{id:'twin-floor',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);svg('stop',{offset:'0%','stop-color':'#fff7e7'},grad);svg('stop',{offset:'100%','stop-color':'#c6ddd4'},grad);
  const wall=svg('linearGradient',{id:'twin-wall',x1:'0%',y1:'0%',x2:'100%',y2:'100%'},defs);svg('stop',{offset:'0%','stop-color':'#cce8df'},wall);svg('stop',{offset:'100%','stop-color':'#3e8b82'},wall);
  const buttons=$('studio-rooms');
  // Preserve focused buttons during selection; only build them once.
  if(!buttons.children.length)for(const item of ROOMS){const b=document.createElement('button');b.type='button';b.dataset.room=item.id;b.addEventListener('click',()=>{room=item;renderRooms();});buttons.append(b);}
  for(const b of buttons.children){b.textContent=tr(b.dataset.room);b.setAttribute('aria-pressed',String(b.dataset.room===room.id));}for(const b of $('studio-twin-hotspots')?.children??[])b.setAttribute('aria-pressed',String(b.dataset.room===room.id));
  for(const item of [...ROOMS].sort((a,b)=>a.x+a.y-b.x-b.y)){
    const {x,y,w,h}=item,active=item.id===room.id;
    const a=iso(x,y),b=iso(x+w,y),c=iso(x+w,y+h),d=iso(x,y+h);
    const bottomC=iso(x+w,y+h,-.4),bottomB=iso(x+w,y,-.4),bottomD=iso(x,y+h,-.4);
    polygon(plan,[b,c,bottomC,bottomB],{fill:'#32625c',stroke:'#093d37'});
    polygon(plan,[c,d,bottomD,bottomC],{fill:'#204944',stroke:'#093d37'});
    polygon(plan,[a,b,c,d],{fill:active?'#f8d7aa':'url(#twin-floor)',stroke:'#0a534a','stroke-width':2});
    const q=.72;
    polygon(plan,[a,b,iso(x+w,y,q),iso(x,y,q)],{fill:'url(#twin-wall)',stroke:'#94c4b8','stroke-width':1});
    polygon(plan,[a,d,iso(x,y+h,q),iso(x,y,q)],{fill:'#8ec9bd','fill-opacity':.58,stroke:'#b6e2d7','stroke-width':1});
    const p=iso(x+w/2,y+h/2),chair=item.id==='care'||item.id==='consult';
    if(chair){svg('ellipse',{cx:p[0],cy:p[1]+4,rx:20,ry:9,fill:'#235d52','fill-opacity':.23},plan);svg('rect',{x:p[0]-13,y:p[1]-17,width:26,height:12,rx:6,fill:'#146e63',transform:'rotate(-28 '+p[0]+' '+p[1]+')'},plan);svg('circle',{cx:p[0]+12,cy:p[1]-17,r:5,fill:'#faf5de'},plan);}
    else if(item.id==='imaging'){svg('path',{d:'M'+(p[0]-13)+' '+(p[1]+5)+'v-22h26v22',stroke:'#f9f7ec','stroke-width':6,fill:'none','stroke-linejoin':'round'},plan);}
    else{svg('rect',{x:p[0]-22,y:p[1]-14,width:44,height:15,rx:5,fill:item.id==='reception'?'#ca9965':'#eaf1e5',stroke:'#9d9c83',transform:'rotate(-28 '+p[0]+' '+p[1]+')'},plan);svg('circle',{cx:p[0]-16,cy:p[1]-20,r:6,fill:'#468b6f'},plan);}
    svg('circle',{cx:p[0],cy:p[1]+12,r:4,fill:active?'#d99248':'#0a8a77',stroke:'#fff','stroke-width':1},plan);
    const label=svg('text',{x:p[0],y:p[1]+28,'text-anchor':'middle','font-size':11,fill:'#103e37','font-weight':700},plan);label.textContent=item.used+'/'+item.capacity;
  }
  $('studio-room-name').textContent=tr(room.id);$('studio-room-usage').textContent=tr('occupancy')+': '+room.used+' / '+room.capacity;
}
function renderAnalytics(){
  const history=syntheticHistory(),actual=history.slice(-7),forecast=predictBookings(fitBookingModel(history),history.length),stats=roomStats();
  const validation=validateBookings(history);$('ml-mae').textContent=validation.mae.toFixed(2);$('ml-baseline-mae').textContent=validation.baseline.toFixed(2);
  $('studio-occupancy').textContent=stats.percent+'%';$('studio-visits').textContent=String(history.reduce((a,b)=>a+b,0));$('studio-forecast-total').textContent=String(forecast.reduce((a,b)=>a+b,0));
  const bars=$('studio-bars'),rows=$('studio-data');bars.replaceChildren();rows.replaceChildren();
  const max=Math.max(...actual,...forecast);
  for(const [i,n] of [...actual,...forecast].entries()){const bar=document.createElement('div');bar.className='studio-bar';bar.dataset.forecast=String(i>=7);bar.style.height=n/max*100+'%';bars.append(bar);}
  renderTrend(actual,forecast,stats);
  for(let i=0;i<7;i++){const row=document.createElement('tr');for(const n of [i+1,actual[i],forecast[i]]){const td=document.createElement('td');td.textContent=String(n);row.append(td);}rows.append(row);}
}
function renderTrend(actual,forecast,stats){
 const s=$('studio-trend'),points=[...actual,...forecast],max=Math.ceil(Math.max(...points)/5)*5;
 s.replaceChildren();const title=svg('title',{id:'studio-trend-title'},s);title.textContent=tr('mlForecast');
 const defs=svg('defs',{},s),grad=svg('linearGradient',{id:'studio-area',x1:'0%',y1:'0%',x2:'0%',y2:'100%'},defs);
 svg('stop',{offset:'0%','stop-color':'#13b39b','stop-opacity':.36},grad);svg('stop',{offset:'100%','stop-color':'#13b39b','stop-opacity':.02},grad);
 const X=i=>46+i*49,Y=n=>230-n/max*188;
 for(let i=0;i<=4;i++){const n=max*i/4,y=Y(n);svg('line',{x1:46,x2:690,y1:y,y2:y,stroke:'#a4c5bc','stroke-opacity':.28,'stroke-dasharray':'3 6'},s);const t=svg('text',{x:35,y:y+4,'text-anchor':'end',fill:'#456c60','font-size':11},s);t.textContent=String(Math.round(n));}
 svg('rect',{x:X(7)-22,y:28,width:690-X(7)+22,height:202,fill:'#f8c892','fill-opacity':.07,rx:9},s);
 const path=(values,start)=>values.map((n,i)=>(i?'L':'M')+X(i+start)+' '+Y(n)).join(' ');
 svg('path',{d:path(actual,0)+' L'+X(6)+' 230 L46 230 Z',fill:'url(#studio-area)'},s);
 svg('path',{d:path(actual,0),fill:'none',stroke:'#0b9278','stroke-width':3.5,'stroke-linejoin':'round','stroke-linecap':'round'},s);
 svg('path',{d:path([actual[6],...forecast],6),fill:'none',stroke:'#d6a24d','stroke-width':3,'stroke-dasharray':'7 6','stroke-linecap':'round'},s);
 for(let i=0;i<points.length;i++){const x=X(i),y=Y(points[i]),c=svg('circle',{cx:x,cy:y,r:5.5,fill:i<7?'#0b9278':'#d6a24d',stroke:'#f8fcf8','stroke-width':2,tabindex:0,role:'img','aria-label':(i<7?tr('actual'):tr('mlLearned'))+' '+(i%7+1)+': '+points[i]},s);const show=()=>{$('studio-chart-readout').textContent=(i<7?tr('actual'):tr('mlLearned'))+' · '+(i%7+1)+' · '+points[i];};c.addEventListener('focus',show);c.addEventListener('pointerenter',show);}
 for(const i of [0,2,4,6,7,9,11,13]){const t=svg('text',{x:X(i),y:253,'text-anchor':'middle',fill:'#456c60','font-size':10},s);t.textContent=(i%7+1).toString();}
 $('studio-chart-readout').textContent=tr('mlForecast');
 $('studio-ring').style.setProperty('--occupancy',stats.percent+'%');
 $('studio-ring').querySelector('strong').textContent=stats.percent+'%';
 const root=$('studio-room-bars');root.replaceChildren();for(const r of ROOMS){const row=document.createElement('div'),label=document.createElement('span'),bar=document.createElement('i');label.textContent=tr(r.id)+' · '+r.used+'/'+r.capacity;bar.style.setProperty('--load',r.used/r.capacity*100+'%');row.append(label,bar);root.append(row);}
}
function localize(){
  document.querySelectorAll('[data-studio-text]').forEach(e=>e.textContent=tr(e.dataset.studioText));
  document.querySelectorAll('[data-studio-alt]').forEach(e=>e.alt=tr(e.dataset.studioAlt));
  document.querySelectorAll('.studio-teeth').forEach(e=>e.setAttribute('aria-label',tr('chartLabel')));
  renderTimeline();renderSelection();renderRooms();renderAnalytics();const dropdown=$('studio-tooth-select');if(dropdown)for(const opt of dropdown.options)opt.textContent=opt.value+' · '+tr(toothType(Number(opt.value)));
}
function installArtwork(){
 const photo=$('studio-twin-picture'),image=$('twin-art'),plan=$('studio-floorplan'),host=$('twin-webgl'),switcher=$('studio-twin-switch'),tools=$('twin-camera-tools'),error=$('twin-error'),auto=$('twin-auto');
 let view='photo',sequence=0,loading=null;
 function chooseRoom(id){const next=ROOMS.find(r=>r.id===id);if(next){room=next;renderRooms();}}
 function showState(next){view=next;photo.hidden=!['photo','top'].includes(view);plan.hidden=view!=='plan';host.hidden=view!=='3d';tools.hidden=view!=='3d';for(const b of switcher.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.twinView===view));if(view!=='3d'){twinScene?.setAuto(false);auto.checked=false;}}
 async function show(next){
  const request=++sequence;error.hidden=true;
  if(next==='3d'){
   showState('3d');host.setAttribute('aria-busy','true');host.dataset.state='loading';
   try{
    if(!twinScene){loading??=createTwin(host,chooseRoom);twinScene=await loading;}
    if(request!==sequence)return;twinScene.select(room.id);twinScene.resize();host.dataset.state='ready';
   }catch(e){if(request===sequence){showState('photo');error.hidden=false;host.dataset.state='error';}loading=null;console.warn('Clinic Twin 3D:',e);}
   finally{host.removeAttribute('aria-busy');}
  }else{showState(next);if(next==='photo'||next==='top')image.src='/assets/images/dental-studio/next/'+(next==='photo'?'twin-perspective':'twin-floor')+'.webp';}
 }
 for(const b of switcher.querySelectorAll('button'))b.addEventListener('click',()=>show(b.dataset.twinView));
 auto.addEventListener('change',()=>twinScene?.setAuto(auto.checked));$('twin-reset').addEventListener('click',()=>twinScene?.reset());
 host.addEventListener('twin-context-lost',()=>{host.dataset.state='error';showState('photo');error.hidden=false;});
 image.addEventListener('error',()=>{showState('plan');error.hidden=false;});
 $('studio-detail-dialog').addEventListener('close',()=>{twinScene?.setAuto(false);auto.checked=false;showState('photo');image.src='/assets/images/dental-studio/next/twin-perspective.webp';sequence++;});
 const dialog=$('studio-detail-dialog');
 dialog.addEventListener('studio:open',async event=>{
  if(event.detail.id!=='twin')return;
  await show('3d');
  if(dialog.open&&view==='3d'&&host.dataset.state==='ready'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){auto.checked=true;twinScene?.setAuto(true);}
 });
 const modeButtons=[...document.querySelectorAll('[data-vision-mode]')];
 function visionMode(mode){
  $('studio-vision-atlas').hidden=mode!=='atlas';
  $('studio-vision-experiment').hidden=mode!=='experiment';
  for(const button of modeButtons)button.setAttribute('aria-pressed',String(button.dataset.visionMode===mode));
 }
 for(const button of modeButtons)button.addEventListener('click',()=>visionMode(button.dataset.visionMode));
 const main=$('vision-atlas-image'),title=$('vision-atlas-title');
 for(const b of document.querySelectorAll('[data-atlas-src]'))b.addEventListener('click',()=>{main.src=b.dataset.atlasSrc;title.dataset.studioText=b.dataset.atlasKey;title.textContent=tr(b.dataset.atlasKey);for(const other of document.querySelectorAll('[data-atlas-src]'))other.setAttribute('aria-pressed',String(other===b));});
}
function boot(){
  initTeeth('studio-teeth');initTeeth('studio-passport-teeth',true);
  const dropdown=$('studio-tooth-select');for(const n of DENTITION){const option=document.createElement('option');option.value=String(n);option.textContent=String(n)+' · '+tr(toothType(n));dropdown.append(option);}dropdown.value=String(selected);dropdown.addEventListener('change',()=>selectTooth(Number(dropdown.value)));
  const dialog=$('studio-detail-dialog'),dialogBody=$('studio-dialog-body'),dialogTitle=$('studio-detail-title'),close=$('studio-dialog-close');
  let active=null,origin=null,trigger=null;
  function setActive(id){
    document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.panel===id)));
    document.querySelectorAll('.studio-feature').forEach(card=>card.toggleAttribute('data-active',card.dataset.feature===id));
  }
  function restore(){
    if(!active)return;
    const target=$('studio-'+active);
    if(target&&origin){origin.append(target);target.classList.remove('studio-expanded');}
    const previous=trigger;active=null;origin=null;trigger=null;setActive(null);
    document.documentElement.classList.remove('studio-dialog-open');
    if(previous?.isConnected)previous.focus({preventScroll:true});
  }
  function openPanel(id,source){
    const target=$('studio-'+id);if(!target||!dialog||dialog.open)return;
    active=id;origin=target.parentElement;trigger=source;setActive(id);
    dialogTitle.textContent=tr(id);
    dialogBody.append(target);target.classList.add('studio-expanded');
    try{dialog.showModal();}catch(e){restore();throw e;}
    document.documentElement.classList.add('studio-dialog-open');dialog.scrollTop=0;close.focus();
    if(id==='anatomy')anatomyViewer?.start();
    dialog.dispatchEvent(new CustomEvent('studio:open',{detail:{id}}));
  }
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',restore);
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
  onLanguageChange(()=>{if(active)dialogTitle.textContent=tr(active);});
  document.querySelectorAll('[data-panel]').forEach(button=>button.addEventListener('click',()=>openPanel(button.dataset.panel,button)));
  document.querySelectorAll('[data-open-panel]').forEach(button=>button.addEventListener('click',()=>openPanel(button.dataset.openPanel,button)));
  document.querySelectorAll('[data-studio-launch]').forEach(link=>link.addEventListener('click',event=>{event.preventDefault();openPanel(link.dataset.studioLaunch,link);}));
  for(const key of ['yaw','pitch','zoom'])controls[key].addEventListener('input',()=>{renderSelection();drawTooth();anatomyViewer?.setView({yaw:Number(controls.yaw.value),pitch:Number(controls.pitch.value),zoom:Number(controls.zoom.value)});});
  const tissueInputs=[...document.querySelectorAll('[data-tissue]')];
  function syncPreset(){const layer=controls.layer.value;for(const input of tissueInputs)input.checked=layer==='outer'||layer==='dentin'&&['dentin','pulp'].includes(input.dataset.tissue)||layer==='pulp'&&input.dataset.tissue==='pulp';}
  controls.layer.addEventListener('change',()=>{syncPreset();renderSelection();drawTooth();anatomyViewer?.setLayer(controls.layer.value,$('studio-section-toggle')?.checked??true);});
  function syncTissues(){anatomyViewer?.setTissues(Object.fromEntries(tissueInputs.map(input=>[input.dataset.tissue,input.checked])),$('studio-section-toggle')?.checked??true);}
  for(const input of tissueInputs)input.addEventListener('change',syncTissues);
  $('studio-section-toggle')?.addEventListener('change',syncTissues);
  $('studio-reset').addEventListener('click',()=>{controls.yaw.value=20;controls.pitch.value=8;controls.zoom.value=100;controls.layer.value='outer';if($('studio-section-toggle'))$('studio-section-toggle').checked=true;renderSelection();drawTooth();anatomyViewer?.setView({yaw:20,pitch:8,zoom:100});syncPreset();anatomyViewer?.setLayer('outer',true);});
  anatomyViewer=installAnatomyViewer({initial:selected,translate:tr});
  renderAnalytics();localize();drawTooth();onLanguageChange(localize);installArtwork();
  const refreshOs=installDentaOs({getLang,tr,openPanel,selectTooth,
    setLayer:layer=>{controls.layer.value=layer;controls.layer.dispatchEvent(new Event('change'));},
    getSelected:()=>selected,renderTimeline});
  onLanguageChange(refreshOs);
}
boot();
installVisionLab();
