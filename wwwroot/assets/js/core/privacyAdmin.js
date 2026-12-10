import { apiFetch } from '../services/apiClient.js';
const rows=document.getElementById('rows'),status=document.getElementById('status');let offset=0;
async function load(){
 rows.replaceChildren();
 try{
 const data=await apiFetch('/privacy-requests/admin?offset='+offset,{dedupe:false});
 status.textContent='Requests / Запросы: '+data.length+' (offset '+offset+')'; document.getElementById('prev').disabled=offset===0;document.getElementById('next').disabled=data.length<100;
 for(const r of data){const card=document.createElement('article'),h=document.createElement('h2'),p=document.createElement('p');h.textContent='#'+r.id+' — '+r.kind;p.textContent='Patient ID: '+r.patientId+' · '+new Date(r.createdAt).toLocaleString()+' · '+(r.resolution||'pending');card.append(h,p);
 if(!r.closedAt){const form=document.createElement('form');form.innerHTML='<label>Resolution / Решение <select name="resolution"><option value="fulfilled">Fulfilled</option><option value="denied">Denied</option><option value="withdrawn">Withdrawn by requester</option></select></label><label><input type="checkbox" required name="verified"> Identity, retention, actual resolution and notice checked / Проверены личность, сроки, исполнение и уведомление.</label><button class="dc-legal-action">Close request / Закрыть запрос</button>';form.addEventListener('submit',async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;try{await apiFetch('/privacy-requests/admin/'+r.id+'/close',{method:'POST',body:JSON.stringify({resolution:form.elements.resolution.value,confirmExternalReview:form.elements.verified.checked})});await load();}catch{status.textContent='Could not close request / Не удалось закрыть запрос.';b.disabled=false;}});card.append(form);}rows.append(card);}
 }catch(err){status.textContent=[401,403].includes(err.status)?'Access denied / Доступ запрещён':'Unable to load / Не удалось загрузить';}
}
document.getElementById('load').onclick=load;document.getElementById('prev').onclick=()=>{offset=Math.max(0,offset-100);load();};document.getElementById('next').onclick=()=>{offset+=100;load();};load();
