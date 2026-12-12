import {getLang,onLanguageChange} from '../core/i18n.js';
import {DENTITION,DEMO_EVENTS,SHADES,ROOMS,toothType,toothMesh,projectMesh,roomStats,syntheticHistory,demoForecast} from './studioModel.js';
import {studioText} from './studioLocales.js';
import {installVisionLab} from './visionPage.js';
const $=id=>document.getElementById(id);
const tr=k=>studioText(getLang(),k);
const svgNS='http://www.w3.org/2000/svg';
function svg(tag,attrs={},parent){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(parent)parent.append(e);return e;}
let selected=11,room=ROOMS[0],mesh=null,meshKey='';
const controls={yaw:$('studio-yaw'),pitch:$('studio-pitch'),zoom:$('studio-zoom'),layer:$('studio-layer')};
function selectTooth(number){selected=number;renderSelection();drawTooth();}
function renderSelection(){
  document.querySelectorAll('.studio-teeth button').forEach(b=>{b.setAttribute('aria-pressed',String(Number(b.dataset.tooth)===selected));b.setAttribute('aria-label',tr('tooth')+' '+b.dataset.tooth);});
  $('studio-tooth-label').textContent=tr('tooth')+' '+selected+' · '+tr(toothType(selected))+' · '+tr(controls.layer.value);
  $('studio-passport-selection').textContent=tr('selected')+': '+selected+' · '+tr(toothType(selected));
  document.querySelectorAll('#studio-timeline li').forEach(li=>li.dataset.selected=String(Number(li.dataset.tooth)===selected));
}
function initTeeth(id,passport=false){const root=$(id);root.setAttribute('role','group');root.setAttribute('aria-label',tr('chartLabel'));for(const n of DENTITION){
  const button=document.createElement('button');button.type='button';button.textContent=String(n);button.dataset.tooth=String(n);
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
  for(const event of DEMO_EVENTS){const li=document.createElement('li');li.dataset.tooth=event.tooth??'';const date=document.createElement('time');date.dateTime=event.date;date.textContent=new Intl.DateTimeFormat(getLang(),{dateStyle:'medium',timeZone:'UTC'}).format(new Date(event.date+'T12:00:00Z'));const title=document.createElement('strong');title.textContent=tr(event.kind)+(event.tooth?' · '+tr('tooth')+' '+event.tooth:'');li.append(date,title);root.append(li);}
}
function renderSmile(target,shade,braces){
  target.replaceChildren();svg('rect',{width:480,height:240,rx:14,fill:'#c78876'},target);
  svg('path',{d:'M24 120 Q125 14 240 52 Q355 14 456 120 Q365 210 240 202 Q115 210 24 120Z',fill:'#a74c58'},target);
  svg('path',{d:'M40 121 Q140 65 240 72 Q340 65 440 121 Q340 182 240 177 Q140 182 40 121Z',fill:'#552e39'},target);
  for(let i=0;i<10;i++){
    const x=69+i*34,offset=Math.abs(4.5-i)*3.2;
    svg('rect',{x,y:91+offset,width:32,height:53-offset*.7,rx:9,fill:shade,stroke:'#bca38a','stroke-width':.8},target);
    svg('rect',{x:x+2,y:150-offset*.45,width:28,height:18,rx:7,fill:shade,stroke:'#bca38a','stroke-width':.7},target);
    if(braces)svg('rect',{x:x+10,y:116+offset*.4,width:12,height:11,rx:2,fill:'#c5d5da',stroke:'#60757a','stroke-width':1},target);
  }
  if(braces)svg('path',{d:'M77 128 Q240 112 403 128',stroke:'#dbe9eb','stroke-width':2.5,fill:'none'},target);
}
function updateSmile(){renderSmile($('studio-smile-preview'),SHADES[Number($('studio-shade').value)]??SHADES[2],$('studio-braces').checked);$('studio-smile-compare').style.setProperty('--comparison',$('studio-comparison').value+'%');}
const iso=(x,y,z=0)=>[235+(x-y)*33,67+(x+y)*18-z*36];
const polygon=(root,points,attrs)=>svg('polygon',{points:points.map(p=>p.join(',')).join(' '),...attrs},root);
function renderRooms(){
  const plan=$('studio-floorplan');plan.replaceChildren();const buttons=$('studio-rooms');
  // Preserve focused buttons during selection; only build them once.
  if(!buttons.children.length)for(const item of ROOMS){const b=document.createElement('button');b.type='button';b.dataset.room=item.id;b.addEventListener('click',()=>{room=item;renderRooms();});buttons.append(b);}
  for(const b of buttons.children){b.textContent=tr(b.dataset.room);b.setAttribute('aria-pressed',String(b.dataset.room===room.id));}
  for(const item of [...ROOMS].sort((a,b)=>a.x+a.y-b.x-b.y)){
    const {x,y,w,h}=item,active=item.id===room.id;
    const a=iso(x,y),b=iso(x+w,y),c=iso(x+w,y+h),d=iso(x,y+h);
    const bottomC=iso(x+w,y+h,-.4),bottomB=iso(x+w,y,-.4),bottomD=iso(x,y+h,-.4);
    polygon(plan,[b,c,bottomC,bottomB],{fill:'#32625c',stroke:'#093d37'});
    polygon(plan,[c,d,bottomD,bottomC],{fill:'#204944',stroke:'#093d37'});
    polygon(plan,[a,b,c,d],{fill:active?'#ffcf9c':'#b4e5d9',stroke:'#0a534a','stroke-width':2});
    const p=iso(x+w/2,y+h/2);svg('rect',{x:p[0]-13,y:p[1]-11,width:26,height:14,rx:4,fill:active?'#9c5a27':'#0a534a'},plan);
    const label=svg('text',{x:p[0],y:p[1]+13,'text-anchor':'middle','font-size':11,fill:'#103e37','font-weight':700},plan);label.textContent=item.used+'/'+item.capacity;
  }
  $('studio-room-name').textContent=tr(room.id);$('studio-room-usage').textContent=tr('occupancy')+': '+room.used+' / '+room.capacity;
}
function renderAnalytics(){
  const history=syntheticHistory(),actual=history.slice(-7),forecast=demoForecast(history),stats=roomStats();
  $('studio-occupancy').textContent=stats.percent+'%';$('studio-visits').textContent=String(history.reduce((a,b)=>a+b,0));$('studio-forecast-total').textContent=String(forecast.reduce((a,b)=>a+b,0));
  const bars=$('studio-bars'),rows=$('studio-data');bars.replaceChildren();rows.replaceChildren();
  const max=Math.max(...actual,...forecast);
  for(const [i,n] of [...actual,...forecast].entries()){const bar=document.createElement('div');bar.className='studio-bar';bar.dataset.forecast=String(i>=7);bar.style.height=n/max*100+'%';bars.append(bar);}
  for(let i=0;i<7;i++){const row=document.createElement('tr');for(const n of [i+1,actual[i],forecast[i]]){const td=document.createElement('td');td.textContent=String(n);row.append(td);}rows.append(row);}
}
function localize(){
  document.querySelectorAll('[data-studio-text]').forEach(e=>e.textContent=tr(e.dataset.studioText));
  document.querySelectorAll('.studio-teeth').forEach(e=>e.setAttribute('aria-label',tr('chartLabel')));
  renderTimeline();renderSelection();renderRooms();
}
function boot(){
  initTeeth('studio-teeth');initTeeth('studio-passport-teeth',true);
  document.querySelectorAll('[data-panel]').forEach(button=>button.addEventListener('click',()=>{
    document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('.studio-panel').forEach(p=>p.hidden=p.id!=='studio-'+button.dataset.panel);
  }));
  for(const c of Object.values(controls))c.addEventListener('input',()=>{renderSelection();drawTooth();});
  controls.layer.addEventListener('change',()=>{renderSelection();drawTooth();});
  $('studio-reset').addEventListener('click',()=>{controls.yaw.value=20;controls.pitch.value=8;controls.zoom.value=100;controls.layer.value='outer';renderSelection();drawTooth();});
  for(const id of ['studio-shade','studio-braces','studio-comparison'])$(id).addEventListener('input',updateSmile);
  $('studio-braces').addEventListener('change',updateSmile);
  renderSmile($('studio-smile-original'),SHADES[0],false);updateSmile();renderAnalytics();localize();drawTooth();onLanguageChange(localize);
}
boot();
installVisionLab();
