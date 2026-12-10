import {apiFetch} from '../services/apiClient.js';
import {getLang,onLanguageChange} from './i18n.js';
import {auditLocale} from './complianceAuditLocales.js';
const $=id=>document.getElementById(id);
let events=[],items=[],strict=null,before=null,after=0,eventsBusy=false,knowledgeBusy=false,eventMessage='',knowledgeMessage='';
const d=()=>auditLocale(getLang());
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
const date=v=>v?new Date(v).toLocaleString(getLang()):'—';
function render(){
 const l=d();document.querySelectorAll('[data-audit]').forEach(n=>n.textContent=l[n.dataset.audit]);
 $('audit-load').disabled=eventsBusy;$('audit-next').disabled=eventsBusy||events.length<100;
 $('knowledge-load').disabled=knowledgeBusy;$('knowledge-next').disabled=knowledgeBusy||items.length<100;
 $('audit-status').textContent=eventMessage?l[eventMessage]:'';
 $('knowledge-status').textContent=[strict===null?'':strict?l.strictOn:l.strictOff,knowledgeMessage?l[knowledgeMessage]:''].filter(Boolean).join(' · ');
 $('audit-events').replaceChildren(...events.map(e=>el('li','#'+e.id+' · '+date(e.createdAt)+' · '+l.actor+' #'+e.actorAdminId+' · '+e.action+' · '+l.target+' '+e.targetType+' #'+e.targetId+(e.outcome?' · '+e.outcome:''))));
 const list=$('knowledge-entries');list.replaceChildren();
 for(const item of items){
  const card=el('article',null,'audit-entry');const reviewed=item.reviewedAt&&item.reviewedByAdminId&&new Date(item.reviewedAt)>=new Date(item.updatedAt);
  card.append(el('h3',item.title),el('p',item.category+' · '+(!item.isActive?l.inactive:reviewed?l.reviewed:l.unreviewed)+' · '+date(item.updatedAt)),el('p',item.content));
  if(item.isActive&&!reviewed){
   const label=el('label',null,'dc-consent'),check=el('input');check.type='checkbox';label.append(check,el('span',l.confirm));
   const b=el('button',l.approve,'dc-legal-action');b.type='button';b.disabled=true;check.onchange=()=>b.disabled=!check.checked||knowledgeBusy;
   b.onclick=async()=>{if(!check.checked||knowledgeBusy)return;knowledgeBusy=true;render();try{await apiFetch('/compliance-audit/knowledge/'+item.id+'/review',{method:'POST',body:JSON.stringify({updatedAt:item.updatedAt,confirmReviewed:true})});knowledgeMessage='saved';await readKnowledge(after);}catch{knowledgeMessage='error';}finally{knowledgeBusy=false;render();}};
   card.append(label,b);
  }list.append(card);
 }
}
async function loadEvents(cursor){if(eventsBusy)return;eventsBusy=true;eventMessage='';events=[];render();try{const data=await apiFetch('/compliance-audit/events'+(cursor?'?beforeId='+encodeURIComponent(cursor):''),{dedupe:false});events=data;before=data.at(-1)?.id??null;if(!data.length)eventMessage='empty';}catch{eventMessage='error';}finally{eventsBusy=false;render();}}
async function readKnowledge(cursor){const data=await apiFetch('/compliance-audit/knowledge?afterId='+cursor,{dedupe:false});strict=data.strict;items=data.items;after=cursor;if(!items.length)knowledgeMessage='empty';}
async function loadKnowledge(cursor){if(knowledgeBusy)return;knowledgeBusy=true;items=[];knowledgeMessage='';render();try{await readKnowledge(cursor);}catch{strict=null;knowledgeMessage='error';}finally{knowledgeBusy=false;render();}}
$('audit-load').onclick=()=>loadEvents(null);$('audit-next').onclick=()=>loadEvents(before);
$('knowledge-load').onclick=()=>loadKnowledge(0);$('knowledge-next').onclick=()=>loadKnowledge(items.at(-1)?.id??0);
render();onLanguageChange(render);
