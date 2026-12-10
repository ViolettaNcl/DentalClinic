import { installPrivacyCenter } from './privacyCenter.js';
installPrivacyCenter();
document.getElementById('legal-cookie-settings')?.addEventListener('click', () => document.dispatchEvent(new CustomEvent('dc:privacy-open')));
// Do not infer a privacy contact from a general clinic address. A verified
// controller contact must be configured before real deployment.

import { apiFetch } from '../services/apiClient.js';
const status = document.getElementById('privacy-request-status'), list = document.getElementById('privacy-request-results');
const errorText = err => [401,403].includes(err.status) ? 'Войдите как пациент / Sign in as a patient.' : 'Запрос не выполнен / Request not completed.';
document.getElementById('privacy-request-form')?.addEventListener('submit',async e=>{
 e.preventDefault(); const b=e.target.querySelector('button'); b.disabled=true;
 try { const r=await apiFetch('/privacy-requests',{method:'POST',body:JSON.stringify({kind:document.getElementById('privacy-kind').value})}); status.textContent='Запрос принят / Request queued: #'+r.id+'. Данные не удалены / No data was deleted.'; }
 catch(err){status.textContent=errorText(err);} finally{b.disabled=false;}
});
document.getElementById('privacy-request-list')?.addEventListener('click',async ()=>{
 try { const rows=await apiFetch('/privacy-requests/mine'); list.replaceChildren(); for(const r of rows){const li=document.createElement('li');li.textContent='#'+r.id+' — '+r.kind+' — '+(r.resolution||'pending')+' — '+new Date(r.createdAt).toLocaleString();list.append(li);}status.textContent='Requests / Запросы: '+rows.length; }
 catch(err){list.replaceChildren();status.textContent=errorText(err);}
});
