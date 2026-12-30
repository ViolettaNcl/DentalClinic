import {simulateClinicDay,parseStudioLaunch,visibleDemoEvents} from './dentaOsModel.js';
import {osText,localizeOs} from '../core/dentaOsLocales.js';
import {printDentaReport} from '../core/dentaPrint.js';
import {DEMO_EVENTS} from './studioModel.js';

export function installDentaOs({getLang,tr,openPanel,selectTooth,setLayer,getSelected,renderTimeline}){
 const $=id=>document.getElementById(id);
 const t=key=>osText(getLang(),key);
 const deck=$('denta-os-deck'),dialog=$('studio-detail-dialog');
 const tour=['anatomy','passport','twin','analytics','vision'];
 let tourIndex=-1,simulation=null,simulationKey='';
 const clock=minutes=>String(9+Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
 function refreshTour(){
    const btn=$('os-tour-start');
    btn.textContent=t(tourIndex<0?'tourStart':tourIndex>=tour.length-1?'tourStart':'nextTour');
    $('os-tour-progress').textContent=tourIndex<0?t('tourHint'):tourIndex>=tour.length-1?t('tourComplete'):(tourIndex+1)+' / '+tour.length+' · '+tr(tour[tourIndex]);
 }
 $('os-tour-start').addEventListener('click',()=>{
    if(dialog.open)return;
    tourIndex=(tourIndex+1)%tour.length;
    refreshTour();openPanel(tour[tourIndex],$('os-tour-start'));
    if(tour[tourIndex]==='vision')document.querySelector('[data-vision-mode="experiment"]')?.click();
 });
 function launch(config,source){
    if(!config||dialog.open)return;
    if(config.panel==='tour'){deck.scrollIntoView({block:'start'});$('os-tour-start').focus({preventScroll:true});return;}
    if(config.tooth!==null)selectTooth(config.tooth);
    if(config.layer!==null)setLayer(config.layer);
    openPanel(config.panel,source);
    if(config.panel==='vision')document.querySelector('[data-vision-mode="experiment"]')?.click();
 }
 deck.querySelectorAll('[data-os-launch]').forEach(button=>button.addEventListener('click',()=>launch(parseStudioLaunch(button.dataset.osLaunch),button)));
 const initial=parseStudioLaunch(location.search);
 if(initial)requestAnimationFrame(()=>launch(initial,$('os-tour-start')));
 const inputs=['os-visits','os-chairs','os-duration','os-clock'].map($);
 function renderSimulation(){
    const [visits,chairs,duration,step]=inputs.map(i=>Number(i.value));
    const key=[visits,chairs,duration].join('/');
    if(key!==simulationKey){simulation=simulateClinicDay({visits,chairs,duration});simulationKey=key;}
    const snapshot=simulation.snapshots[step];
    $('os-visits-value').textContent=String(visits);$('os-clock-value').textContent=clock(snapshot.minute);
    for(const k of ['arrived','waiting','completed','busy'])$('os-now-'+k).textContent=String(snapshot[k]);
    $('os-utilization').textContent=simulation.utilization+'%';
    $('os-mean-wait').textContent=String(simulation.meanWait);
    $('os-peak').textContent=String(simulation.peakQueue);
    $('os-backlog').textContent=String(simulation.unserved);
    const roomList=$('os-room-status');roomList.replaceChildren();
    snapshot.rooms.forEach((busy,i)=>{
       const item=document.createElement('li');item.dataset.busy=String(busy);
       item.textContent=t('chairs')+' '+(i+1)+' · '+t(busy?'busy':'free');roomList.append(item);
    });
    const chart=$('os-queue-chart');chart.replaceChildren();
    const max=Math.max(1,...simulation.snapshots.map(s=>s.waiting));
    for(let i=0;i<simulation.snapshots.length;i+=4){
        const s=simulation.snapshots[i],cell=document.createElement('div'),value=document.createElement('span'),bar=document.createElement('i'),label=document.createElement('small');
        value.textContent=String(s.waiting);bar.style.height=(s.waiting/max*100)+'%';
        label.textContent=clock(s.minute);cell.append(value,bar,label);chart.append(cell);
    }
 }
 for(const input of inputs)input.addEventListener('input',renderSimulation);
 $('os-passport-filter').addEventListener('change',renderTimeline);
 $('os-passport-print').addEventListener('click',()=>{
    const events=visibleDemoEvents(DEMO_EVENTS,getSelected(),$('os-passport-filter').checked);
    printDentaReport({title:tr('passport')+' · '+tr('demoPatient'),note:tr('demoNote'),
       lines:events.length?events.map(e=>e.date+' · '+tr(e.kind)+(e.tooth?' · '+tr('tooth')+' '+e.tooth:'')):[t('emptyEvents')]});
 });
 function refresh(){
    localizeOs(document,getLang());refreshTour();renderSimulation();
 }
 refresh();
 return refresh;
}
