import { getLang, onLanguageChange } from './i18n.js';
import { legalLocale } from './legalLocales.js';
import { privacySelfServiceLocale } from './privacySelfServiceLocales.js';
import { preferences } from './privacyPreferences.js';
import { apiFetch } from '../services/apiClient.js';
const $=id=>document.getElementById(id);
const status=$('privacy-request-status'), list=$('privacy-request-results');
let message=null, results=null, exportMessage=null, withdrawalBusy=false;
function renderStatus() {
 const d=legalLocale(getLang());
 status.textContent=message ? (message.self?privacySelfServiceLocale(getLang())[message.key]:d[message.key])+(message.extra!==undefined?' '+message.extra:''):'';
 list.replaceChildren();
 if(results) for(const row of results){
  const li=document.createElement('li'), title=document.createElement('strong'), detail=document.createElement('span');
  title.textContent='#'+row.id+' · '+(d[row.kind]||d.kind);
  detail.textContent=(d[row.resolution||'pending']||d.pending)+' · '+new Date(row.createdAt).toLocaleString(getLang());
  li.append(title,detail);
  if(!row.closedAt && ['access','correction','deletion'].includes(row.kind)){
   const button=document.createElement('button');button.type='button';button.className='legal-withdraw';button.textContent=privacySelfServiceLocale(getLang()).withdrawRequest;button.disabled=withdrawalBusy;
   button.addEventListener('click',async()=>{
    if(withdrawalBusy)return;withdrawalBusy=true;renderStatus();
    try{await apiFetch('/privacy-requests/'+encodeURIComponent(row.id)+'/withdraw',{method:'POST'});results=await apiFetch('/privacy-requests/mine',{dedupe:false});message={key:'withdrawDone',self:true};}
    catch{message={key:'withdrawError',self:true};}finally{withdrawalBusy=false;renderStatus();}
   });li.append(button);
  }
  list.append(li);
 }
}
function refreshMap(){const d=legalLocale(getLang());$('legal-map-state').textContent=preferences()?.maps===true?d.selected:d.notSelected;}
function applyLocale(){
 const lang=getLang(),d=legalLocale(lang);
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title='DentalClinic — '+d.title;
 document.querySelectorAll('[data-legal-text]').forEach(n=>{n.textContent=d[n.dataset.legalText];});
 document.querySelectorAll('[data-legal-aria]').forEach(n=>n.setAttribute('aria-label',d[n.dataset.legalAria]));
 document.querySelectorAll('[data-legal-section]').forEach(n=>{n.textContent=d.sections[n.dataset.legalSection][Number(n.dataset.paragraph)];});
 document.querySelectorAll('[data-privacy-self]').forEach(n=>n.textContent=privacySelfServiceLocale(lang)[n.dataset.privacySelf]);
 renderExportStatus();renderStatus();refreshMap();
}
applyLocale();onLanguageChange(applyLocale);
document.addEventListener('dc:privacy-change',refreshMap);
document.querySelectorAll('[data-open-privacy]').forEach(b=>b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('dc:privacy-open'))));
const sectionIds=['privacy','terms','refunds','cookies','rights','business','accessibility'];
function markSection(id){
 const target=sectionIds.includes(id)?id:'privacy';
 document.querySelectorAll('.legal-nav a,.legal-quick-card').forEach(a=>{if(a.hash==='#'+target)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
}
function fromHash(){
 const target=location.hash.slice(1);
 if(sectionIds.includes(target)){
  document.getElementById(target)?.querySelector('details.legal-more')?.setAttribute('open','');
  markSection(target);
 }else markSection('privacy');
}
fromHash();window.addEventListener('hashchange',fromHash);
document.querySelectorAll('.legal-nav a,.legal-quick-card').forEach(a=>a.addEventListener('click',()=>{
 const target=a.hash.slice(1);document.getElementById(target)?.querySelector('details.legal-more')?.setAttribute('open','');markSection(target);
}));
if ('IntersectionObserver' in window) {
 const sections=[...document.querySelectorAll('.legal-content .legal-doc')];
 const observer=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
  if(visible)markSection(visible.target.id);
 },{rootMargin:'-18% 0px -55% 0px',threshold:0});
 sections.forEach(section=>observer.observe(section));
}
const errorKey=err=>[401,403].includes(err.status)?'signIn':'error';
$('privacy-request-form').addEventListener('submit',async e=>{
 e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;message={key:'loading'};renderStatus();
 try {const r=await apiFetch('/privacy-requests',{method:'POST',body:JSON.stringify({kind:$('privacy-kind').value})});message={key:'queued',extra:'#'+r.id};}
 catch(err){message={key:errorKey(err)};}finally{b.disabled=false;renderStatus();}
});
$('privacy-request-list').addEventListener('click',async e=>{
 const b=e.currentTarget;b.disabled=true;message={key:'loading'};renderStatus();
 try{results=await apiFetch('/privacy-requests/mine',{dedupe:false});message=results.length?{key:'count',extra:results.length}:{key:'empty'};}
 catch(err){results=null;message={key:errorKey(err)};}finally{b.disabled=false;renderStatus();}
});

function renderExportStatus(){
 $('privacy-export-status').textContent=exportMessage?privacySelfServiceLocale(getLang())[exportMessage]:'';
}
$('privacy-export-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector('button'),password=$('privacy-export-password');
 button.disabled=true;exportMessage=null;renderExportStatus();
 try {
  const data=await apiFetch('/privacy-export',{method:'POST',body:JSON.stringify({password:password.value})});
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='DentalClinic-account-data.json';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  exportMessage=Object.values(data.truncated||{}).some(Boolean)?'exportTruncated':'exportDone';
 } catch {exportMessage='exportFailed';}
 finally{password.value='';button.disabled=false;renderExportStatus();}
});
