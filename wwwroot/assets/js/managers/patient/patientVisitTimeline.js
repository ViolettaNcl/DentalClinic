import {osText,localizeOs} from '../../core/dentaOsLocales.js';
import {printDentaReport} from '../../core/dentaPrint.js';

const statuses=new Set(['pending','confirmed','completed','cancelled']);
export function visitRows(appointments){
 if(!Array.isArray(appointments))return [];
 // A minimal projection of the already authorized response. No comments,
 // contacts, IDs, diagnosis or guessed tooth information are used.
 return appointments.filter(a=>a&&statuses.has(a.status)).map(a=>({
   status:a.status,date:typeof a.appointmentDate==='string'?a.appointmentDate:null,
   doctor:typeof a.doctorName==='string'?a.doctorName.slice(0,150):''
 })).sort((a,b)=>(b.date??'').localeCompare(a.date??''));
}
export function renderVisitTimeline(root,appointments,{lang,formatDate,formatTime,statusLabel,loaded}){
 if(!root)return;
 localizeOs(root,lang);
 const $=id=>root.querySelector('#'+id),list=$('patient-timeline-list'),next=$('patient-timeline-next'),print=$('patient-timeline-print');
 list.replaceChildren();print.disabled=!loaded;
 const rows=loaded?visitRows(appointments):[];
 const history=rows.filter(a=>['completed','cancelled'].includes(a.status));
 const upcoming=rows.filter(a=>['pending','confirmed'].includes(a.status)&&a.date&&Number.isFinite(Date.parse(a.date))&&Date.parse(a.date)>=Date.now())
   .sort((a,b)=>a.date.localeCompare(b.date))[0];
 const display=a=>[a.date?formatDate(a.date):'—',a.date&&!a.date.includes('T00:00')?formatTime(a.date):'',a.doctor||'—',statusLabel(a.status)].filter(Boolean).join(' · ');
 next.textContent=upcoming?display(upcoming):'—';
 if(!history.length){
   const item=root.ownerDocument.createElement('li');item.textContent=osText(lang,loaded?'emptyEvents':'historyUnavailable');list.append(item);
 }else{
   for(const a of history.slice(0,20)){const item=root.ownerDocument.createElement('li');item.textContent=display(a);list.append(item);}
 }
 print.onclick=loaded?()=>printDentaReport({title:osText(lang,'realHistory'),note:osText(lang,'historyNote'),lines:history.length?history.map(display):[osText(lang,'emptyEvents')]}):null;
}
