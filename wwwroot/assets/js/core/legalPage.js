import { installPrivacyCenter } from './privacyCenter.js';
import { getLang, setLang, onLanguageChange } from './i18n.js';
import { legalLocale } from './legalLocales.js';
import { preferences } from './privacyPreferences.js';
import { apiFetch } from '../services/apiClient.js';
const $=id=>document.getElementById(id);
const status=$('privacy-request-status'), list=$('privacy-request-results'), picker=$('legal-language');
let message=null, results=null;
function renderStatus() {
 const d=legalLocale(getLang());
 status.textContent=message ? d[message.key]+(message.extra!==undefined?' '+message.extra:''):'';
 list.replaceChildren();
 if(results) for(const row of results){
  const li=document.createElement('li'), title=document.createElement('strong'), detail=document.createElement('span');
  title.textContent='#'+row.id+' · '+(d[row.kind]||d.kind);
  detail.textContent=(d[row.resolution||'pending']||d.pending)+' · '+new Date(row.createdAt).toLocaleString(getLang());
  li.append(title,detail);list.append(li);
 }
}
function refreshMap(){const d=legalLocale(getLang());$('legal-map-state').textContent=preferences()?.maps===true?d.selected:d.notSelected;}
function applyLocale(){
 const lang=getLang(),d=legalLocale(lang);
 document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
 document.title='DentalClinic — '+d.title;picker.value=lang;
 document.querySelectorAll('[data-legal-text]').forEach(n=>{n.textContent=d[n.dataset.legalText];});
 document.querySelectorAll('[data-legal-aria]').forEach(n=>n.setAttribute('aria-label',d[n.dataset.legalAria]));
 document.querySelectorAll('[data-legal-section]').forEach(n=>{n.textContent=d.sections[n.dataset.legalSection][Number(n.dataset.paragraph)];});
 renderStatus();refreshMap();
}
applyLocale();installPrivacyCenter();onLanguageChange(applyLocale);
picker.addEventListener('change',()=>setLang(picker.value));
document.addEventListener('dc:privacy-change',refreshMap);
document.querySelectorAll('[data-open-privacy]').forEach(b=>b.addEventListener('click',()=>document.dispatchEvent(new CustomEvent('dc:privacy-open'))));
function markSection(){
 const target=location.hash.slice(1)||'privacy';
 document.querySelectorAll('.legal-nav a').forEach(a=>{if(a.hash==='#'+target)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
}
markSection();window.addEventListener('hashchange',markSection);
if ('IntersectionObserver' in window) {
 const sections=[...document.querySelectorAll('.legal-content .legal-doc')];
 const observer=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];
  if(!visible)return;
  document.querySelectorAll('.legal-nav a').forEach(a=>{if(a.hash==='#'+visible.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
 },{rootMargin:'-10% 0px -65% 0px',threshold:0});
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
