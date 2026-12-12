import { getLang, onLanguageChange } from './i18n.js';
import { CURRENCIES, validateRateSnapshot, currencyQuote } from './currencyPricing.js';

const KEY='dc_display_currency';
let selected='RUB';
try {const saved=localStorage.getItem(KEY);if(CURRENCIES.includes(saved))selected=saved;}catch{}
let snapshot=null, pending=null, attempted=false, lastFetch=0;
export const getCurrencyQuote=()=>currencyQuote(selected,snapshot);
const notify=()=>document.dispatchEvent(new CustomEvent('dc:currency-change'));
const words={
 ru:['Валюта цен','Курс Банка России','Курс на','Обновить','Загрузка курса…','Курс недоступен. Цены показаны в рублях.','Последний доступный курс','Пересчёт приблизительный; оплата в валюте не предусмотрена.','Российский рубль','Доллар США','Евро','Алжирский динар'],
 en:['Display currency','Bank of Russia reference rate','Rate date','Refresh','Loading rates…','Rates unavailable. Prices shown in RUB.','Last available rate','Converted prices are approximate; foreign-currency payment is not available.','Russian ruble','US dollar','Euro','Algerian dinar'],
 fr:['Devise affichée','Taux de référence de la Banque de Russie','Date du taux','Actualiser','Chargement des taux…','Taux indisponibles. Prix affichés en RUB.','Dernier taux disponible','Conversion approximative ; le paiement en devises n’est pas disponible.','Rouble russe','Dollar américain','Euro','Dinar algérien'],
 el:['Νόμισμα εμφάνισης','Ισοτιμία αναφοράς της Τράπεζας της Ρωσίας','Ημερομηνία ισοτιμίας','Ανανέωση','Φόρτωση ισοτιμιών…','Οι ισοτιμίες δεν είναι διαθέσιμες. Τιμές σε RUB.','Τελευταία διαθέσιμη ισοτιμία','Η μετατροπή είναι ενδεικτική· δεν παρέχεται πληρωμή σε ξένο νόμισμα.','Ρωσικό ρούβλι','Δολάριο ΗΠΑ','Ευρώ','Δηνάριο Αλγερίας'],
 ar:['عملة عرض الأسعار','سعر الصرف المرجعي لبنك روسيا','تاريخ سعر الصرف','تحديث','جاري تحميل أسعار الصرف…','أسعار الصرف غير متاحة. الأسعار بالروبل.','آخر سعر صرف متاح','التحويل تقريبي؛ الدفع بالعملات الأجنبية غير متاح.','روبل روسي','دولار أمريكي','يورو','دينار جزائري']
};
const locale={ru:'ru-RU',en:'en-US',fr:'fr-FR',el:'el-GR',ar:'ar-DZ'};
async function refreshRates(){
 if(pending)return pending;
 lastFetch=Date.now();
 pending=(async()=>{
  try{
   const response=await fetch('/api/currency/rates',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error('rate endpoint unavailable');
   const valid=validateRateSnapshot(await response.json());
   if(!valid)throw Error('invalid rate snapshot');
   snapshot=valid;
  }catch{
   // No fabricated rate. A previous valid response may be retained for at most seven days.
   if(snapshot && Date.now()-Date.parse(snapshot.rateDate)<=7*86400000)
    snapshot=Object.freeze({...snapshot,isStale:true});
   else snapshot=null;
  }finally{attempted=true;}
 })();
 notify();
 try{await pending;}finally{pending=null;notify();}
}
export function installCurrencyPricing(){
 const host=document.querySelector('.dc-price-disclosure');
 if(!host || document.getElementById('dc-currency-studio'))return;
 const panel=document.createElement('section');
 panel.id='dc-currency-studio';panel.className='dc-currency-studio';
 panel.innerHTML='<div class="dc-currency-head"><span class="dc-currency-icon" aria-hidden="true">↔</span><div><h3 id="dc-currency-title"></h3><span class="dc-currency-provider"></span></div><button type="button" class="dc-currency-refresh"></button></div><div class="dc-currency-options" role="group" aria-labelledby="dc-currency-title"></div><p class="dc-currency-status" role="status" aria-live="polite"></p><p class="dc-currency-note"></p>';
 host.before(panel);
 const options=panel.querySelector('.dc-currency-options'),status=panel.querySelector('.dc-currency-status'),refresh=panel.querySelector('.dc-currency-refresh');
 const buttons=CURRENCIES.map(code=>{
  const button=document.createElement('button');button.type='button';button.className='dc-currency-option';
  const label=document.createElement('strong');label.textContent=code;
  const name=document.createElement('span');name.className='dc-currency-name';
  const rate=document.createElement('small');rate.className='dc-currency-rate';rate.dir='ltr';
  button.append(label,name,rate);
  button.addEventListener('click',()=>{selected=code;try{localStorage.setItem(KEY,code);}catch{}notify();if(code!=='RUB'&&!snapshot)void refreshRates();});
  options.append(button);return {code,button,name,rate};
 });
 const render=()=>{
  const lang=getLang(),w=words[lang]||words.en,loc=locale[lang]||locale.en,active=getCurrencyQuote();
  panel.querySelector('h3').textContent=w[0];panel.querySelector('.dc-currency-provider').textContent=w[1];
  panel.querySelector('.dc-currency-note').textContent=w[7];refresh.textContent=w[3];refresh.disabled=!!pending;
  const fmt=new Intl.NumberFormat(loc,{maximumFractionDigits:4});
  for(const [i,o] of buttons.entries()){
   o.button.setAttribute('aria-pressed',String(o.code===active.code));
   o.name.textContent=w[8+i];
   o.rate.textContent=o.code==='RUB'?'1 RUB':snapshot?'1 RUB ≈ '+fmt.format(snapshot.rates[o.code])+' '+o.code:'—';
  }
  status.textContent=pending?w[4]:snapshot?
   (snapshot.isStale?w[6]:w[2])+': '+new Intl.DateTimeFormat(loc,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(snapshot.rateDate+'T00:00:00Z')):
   attempted?w[5]:w[4];
  panel.classList.toggle('dc-currency-stale',Boolean(snapshot?.isStale||(!snapshot&&attempted)));
 };
 refresh.addEventListener('click',()=>void refreshRates());
 document.addEventListener('dc:currency-change',render);
 onLanguageChange(render);render();void refreshRates();
 // Active pages recheck hourly; sleeping/free hosts refresh on demand, no paid scheduler.
 setInterval(()=>{if(!document.hidden)void refreshRates();},60*60*1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastFetch>=3600000)void refreshRates();});
}
