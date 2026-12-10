import {apiFetch} from '../services/apiClient.js';
import {getLang,onLanguageChange} from './i18n.js';
import {complianceLocale} from './complianceLocales.js';
const $=id=>document.getElementById(id);
let state=null,history=[],message='',busy=false;
function render(){
 const d=complianceLocale(getLang());document.querySelectorAll('#marketing-preferences [data-compliance]').forEach(n=>n.textContent=d[n.dataset.compliance]);
 $('marketing-state').textContent=[state?(state.allowed?d.on:d.off):'',state?.suppressedByRequest?d.suppressed:state&&!state.optInAvailable?d.unavailable:'',message?d[message]:''].filter(Boolean).join(' · ');
 $('marketing-allow').hidden=!state?.optInAvailable||state.allowed;
 for(const id of ['marketing-load','marketing-deny','marketing-allow'])$(id).disabled=busy;
 const list=$('marketing-history');list.replaceChildren();
 for(const event of history){const li=document.createElement('li');li.textContent=(event.allowed?d.accepted:d.declined)+' · '+new Date(event.createdAt).toLocaleString(getLang());list.append(li);}
}
async function run(choice){
 if(busy)return;busy=true;message='loading';render();
 try{if(typeof choice==='boolean'){state=await apiFetch('/marketing-preferences',{method:'POST',body:JSON.stringify({allowed:choice,version:'marketing-2026-12-10-v1'})});message='saved';}else{state=await apiFetch('/marketing-preferences',{dedupe:false});message='';}
 history=await apiFetch('/marketing-preferences/history',{dedupe:false});if(!history.length&&!message)message='empty';
 }catch{state=null;history=[];message='failed';}finally{busy=false;render();}
}
$('marketing-load').onclick=()=>run();$('marketing-deny').onclick=()=>run(false);$('marketing-allow').onclick=()=>run(true);
render();onLanguageChange(render);
