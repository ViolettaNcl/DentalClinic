import {apiFetch} from '../services/apiClient.js';
import {getLang,onLanguageChange} from './i18n.js';
import {complianceLocale} from './complianceLocales.js';
const $=id=>document.getElementById(id);let snapshot=null,message='',busy=false;
function render(){
 const d=complianceLocale(getLang()),b=$('compliance-load');b.disabled=busy;
 document.querySelectorAll('#compliance-overview [data-compliance]').forEach(n=>n.textContent=d[n.dataset.compliance]);
 $('compliance-status').textContent=message?d[message]:'';
 const list=$('compliance-metrics');list.replaceChildren();if(!snapshot)return;
 const x=snapshot,chat=x.chatRetention,flag=v=>v?d.yes:d.no;
 for(const [key,value] of [['pending',x.pendingRequests],['oldest',x.oldestPendingRequestAt?new Date(x.oldestPendingRequestAt).toLocaleString(getLang()):'—'],['reg',x.registrationRecordsWithoutAcknowledgment],['book',x.bookingRecordsWithoutAcknowledgment],['strictReg',flag(x.requireRegistrationAcknowledgment)],['strictBook',flag(x.requireBookingAcknowledgment)],['strictReview',flag(x.requireCompletedVisitForPublicReviews)],['marketing',flag(x.marketingOptInEnabled)],['chatDays',chat.messageRetentionDays],['ipHours',chat.ipRetentionHours],['oldMessages',chat.messagesPastConfiguredAge],['eligible',chat.messagesEligibleForCleanup],['protected',chat.messagesProtectedByPendingRequests],['oldIps',chat.ipPseudonymsPastConfiguredAge]]){
 const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=d[key];dd.textContent=String(value);row.append(dt,dd);list.append(row);
 }
}
$('compliance-load').onclick=async()=>{if(busy)return;busy=true;message='loading';snapshot=null;render();try{snapshot=await apiFetch('/compliance-overview',{dedupe:false});message='';}catch{message='failed';}finally{busy=false;render();}};
render();onLanguageChange(render);
