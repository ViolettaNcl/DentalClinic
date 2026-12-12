import { getLang, onLanguageChange } from './i18n.js';
import { CURRENCIES, usableRateSnapshot, preferRateSnapshot, formatRubleReference, currencyQuote } from './currencyPricing.js';

const KEY='dc_display_currency';
let selected='RUB';
try {const saved=localStorage.getItem(KEY);if(CURRENCIES.includes(saved))selected=saved;}catch{}
const CACHE_KEY='dc_reference_rates_v1';
let snapshot=null, pending=null, attempted=false, lastFetch=0;
// A non-personal, same-session cache prevents RUB flashes on page-to-page navigation.
try{snapshot=usableRateSnapshot(JSON.parse(sessionStorage.getItem(CACHE_KEY)));}catch{}
const rememberRates=()=>{
 try{if(snapshot)sessionStorage.setItem(CACHE_KEY,JSON.stringify(snapshot));else sessionStorage.removeItem(CACHE_KEY);}catch{}
};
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
   const valid=usableRateSnapshot(await response.json());
   if(!valid)throw Error('invalid rate snapshot');
   snapshot=preferRateSnapshot(snapshot,valid);
  }catch{
   // No fabricated rate. A previous valid response may be retained for at most seven days.
   snapshot=preferRateSnapshot(snapshot,null);
  }finally{attempted=true;rememberRates();}
 })();
 notify();
 try{await pending;}finally{pending=null;notify();}
}
const drawerWords={
 ru:['Курсы валют','Закрыть','Выберите валюту отображения'],
 en:['Exchange rates','Close','Choose your display currency'],
 fr:['Taux de change','Fermer','Choisissez la devise affichée'],
 el:['Συναλλαγματικές ισοτιμίες','Κλείσιμο','Επιλέξτε νόμισμα εμφάνισης'],
 ar:['أسعار الصرف','إغلاق','اختر عملة العرض']
};
export function installCurrencyPricing(){
 const host=document.querySelector('.dc-price-disclosure');
 if(!host || document.getElementById('dc-currency-studio'))return;
 // The compact trigger stays in normal document flow; the modal is in the top layer.
 const toolbar=document.createElement('div');toolbar.className='dc-currency-toolbar';
 const trigger=document.createElement('button');trigger.type='button';trigger.id='dc-currency-toggle';
 trigger.className='dc-currency-toggle';trigger.setAttribute('aria-haspopup','dialog');
 trigger.setAttribute('aria-controls','dc-currency-studio');trigger.setAttribute('aria-expanded','false');
 trigger.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h17m-4-4 4 4-4 4M21 16H4m4-4-4 4 4 4"/></svg><span class="dc-currency-trigger-label"></span><strong class="dc-currency-current" dir="ltr">RUB</strong><svg class="dc-currency-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg>';
 toolbar.append(trigger);host.before(toolbar);toolbar.prepend(host);
 const panel=document.createElement('dialog');
 panel.id='dc-currency-studio';panel.className='dc-currency-studio';
 panel.setAttribute('aria-labelledby','dc-currency-title');
 panel.innerHTML='<div class="dc-currency-head"><span class="dc-currency-icon" aria-hidden="true">↔</span><div><h3 id="dc-currency-title"></h3><span class="dc-currency-provider"></span></div><button type="button" class="dc-currency-close" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div class="dc-currency-subhead"><span class="dc-currency-instruction"></span><button type="button" class="dc-currency-refresh"></button></div><div class="dc-currency-options" role="group" aria-labelledby="dc-currency-title"></div><p class="dc-currency-status" role="status" aria-live="polite"></p><p class="dc-currency-note"></p>';
 document.body.append(panel);
 const close=panel.querySelector('.dc-currency-close');
 let closeTimer=0, closing=false;
 const finishClose=()=>{
  clearTimeout(closeTimer);
  if(panel.open)panel.close();
  panel.classList.remove('dc-currency-closing');
  closing=false;
 };
 const dismiss=()=>{
  if(!panel.open||closing)return;
  closing=true;panel.classList.add('dc-currency-closing');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)finishClose();
  else closeTimer=setTimeout(finishClose,360);
 };
 trigger.addEventListener('click',()=>{
  if(panel.open)return;
  panel.showModal();trigger.setAttribute('aria-expanded','true');
  document.documentElement.classList.add('dc-currency-drawer-open');
  close.focus({preventScroll:true});
  if(!snapshot||Date.now()-lastFetch>=3600000)void refreshRates();
 });
 close.addEventListener('click',dismiss);
 panel.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
 });
 panel.addEventListener('animationend',e=>{if(e.target===panel&&closing&&e.animationName==='dcCurrencySlideOut')finishClose();});
 panel.addEventListener('close',()=>{
  clearTimeout(closeTimer);closing=false;panel.classList.remove('dc-currency-closing');
  trigger.setAttribute('aria-expanded','false');
  document.documentElement.classList.remove('dc-currency-drawer-open');
  trigger.focus({preventScroll:true});
 });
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
  const dw=drawerWords[lang]||drawerWords.en;
  panel.dir=lang==='ar'?'rtl':'ltr';toolbar.dir=panel.dir;
  panel.querySelector('h3').textContent=dw[0];panel.querySelector('.dc-currency-provider').textContent=w[1];
  panel.querySelector('.dc-currency-instruction').textContent=dw[2];
  close.setAttribute('aria-label',dw[1]);close.title=dw[1];
  trigger.querySelector('.dc-currency-trigger-label').textContent=dw[0];
  trigger.querySelector('.dc-currency-current').textContent=active.code;
  trigger.setAttribute('aria-label',dw[0]+' — '+active.code);
  panel.querySelector('.dc-currency-note').textContent=w[7];refresh.textContent=w[3];refresh.disabled=!!pending;
  for(const [i,o] of buttons.entries()){
   o.button.setAttribute('aria-pressed',String(o.code===active.code));
   o.name.textContent=w[8+i];
   o.rate.textContent=formatRubleReference(o.code,snapshot,loc);
  }
  status.textContent=pending?w[4]:snapshot?
   (snapshot.isStale?w[6]:w[2])+': '+new Intl.DateTimeFormat(loc,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(snapshot.rateDate+'T00:00:00Z')):
   attempted?w[5]:w[4];
  panel.classList.toggle('dc-currency-stale',Boolean(snapshot?.isStale||(!snapshot&&attempted)));
  trigger.classList.toggle('dc-currency-unavailable',Boolean(!snapshot&&attempted));
  trigger.classList.toggle('dc-currency-old',Boolean(snapshot?.isStale));
  trigger.title=status.textContent;
 };
 refresh.addEventListener('click',()=>void refreshRates());
 document.addEventListener('dc:currency-change',render);
 onLanguageChange(render);render();void refreshRates();
 // Active pages recheck hourly; sleeping/free hosts refresh on demand, no paid scheduler.
 setInterval(()=>{if(!document.hidden)void refreshRates();},60*60*1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastFetch>=3600000)void refreshRates();});
}
