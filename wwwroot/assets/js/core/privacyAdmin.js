import {apiFetch} from '../services/apiClient.js';
import {getLang,onLanguageChange} from './i18n.js';
import {legalLocale} from './legalLocales.js';
const $=id=>document.getElementById(id);
const rows=$('rows'),status=$('status');let offset=0,data=[],message='loading',busy=false;
function localize(){
 const lang=getLang(),d=legalLocale(lang);document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.title='DentalClinic — '+d.adminTitle;
 document.querySelectorAll('[data-admin-text]').forEach(n=>n.textContent=d[n.dataset.adminText]);render();
}
function render(){
 const d=legalLocale(getLang());status.textContent=message==='count'?d.count+' '+data.length+' · '+d.pageOffset+' '+offset:d[message];
 $('prev').disabled=busy||offset===0;$('next').disabled=busy||data.length<100;$('load').disabled=busy;
 rows.replaceChildren();
 for(const r of data){
  const card=document.createElement('article');card.className='legal-doc';
  const h=document.createElement('h2'),p=document.createElement('p');h.textContent='#'+r.id+' — '+(d[r.kind]||d.kind);p.textContent=d.patientId+': '+r.patientId+' · '+new Date(r.createdAt).toLocaleString(getLang())+' · '+(d[r.resolution||'pending']||d.pending);card.append(h,p);
  if(!r.closedAt){
   const form=document.createElement('form');form.className='legal-request';
   const label=document.createElement('label'),select=document.createElement('select');select.name='resolution';label.textContent=d.resolution+' ';
   for(const v of ['fulfilled','denied','withdrawn']){const opt=document.createElement('option');opt.value=v;opt.textContent=d[v];select.append(opt);}label.append(select);
   const confirm=document.createElement('label');confirm.className='dc-consent';const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.required=true;const txt=document.createElement('span');txt.textContent=d.verify;confirm.append(checkbox,txt);
   const button=document.createElement('button');button.className='dc-legal-action';button.textContent=d.closeRequest;form.append(label,confirm,button);
   form.addEventListener('submit',async e=>{e.preventDefault();button.disabled=true;try{await apiFetch('/privacy-requests/admin/'+r.id+'/close',{method:'POST',body:JSON.stringify({resolution:select.value,confirmExternalReview:checkbox.checked})});await load();}catch{message='closeError';status.textContent=legalLocale(getLang()).closeError;button.disabled=false;}});
   card.append(form);
  }
  rows.append(card);
 }
}
async function load(){
 if(busy)return;busy=true;message='loading';data=[];render();
 try{data=await apiFetch('/privacy-requests/admin?offset='+offset,{dedupe:false});message='count';}
 catch(err){data=[];message=[401,403].includes(err.status)?'accessDenied':'error';}
 finally{busy=false;render();}
}
$('load').onclick=load;$('prev').onclick=()=>{offset=Math.max(0,offset-100);load();};$('next').onclick=()=>{offset+=100;load();};
localize();onLanguageChange(localize);load();
