// RUB remains the canonical amount. The rate is quote currency units per RUB.
export const CURRENCIES = Object.freeze(['RUB','USD','EUR','DZD']);
export const SYMBOLS = Object.freeze({RUB:'₽',USD:'$',EUR:'€',DZD:'DZD'});
export function validateRateSnapshot(data) {
 if(!data || data.base!=='RUB' || data.source!=='CBR' || typeof data.isStale!=='boolean' ||
    typeof data.rateDate!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.rateDate) ||
    !Number.isFinite(Date.parse(data.rateDate)) || !Number.isFinite(Date.parse(data.checkedAt))) return null;
 const rates={};
 for(const c of CURRENCIES){
  const n=data.rates?.[c];
  if(typeof n!=='number'||!Number.isFinite(n)||n<=0) return null;
  rates[c]=n;
 }
 if(rates.RUB!==1) return null;
 return Object.freeze({...data,rates:Object.freeze(rates)});
}
export function currencyQuote(code='RUB', snapshot=null){
 const factor=snapshot?.rates?.[code];
 if(code==='RUB'||!CURRENCIES.includes(code)||typeof factor!=='number'||!Number.isFinite(factor)||factor<=0)
  return {code:'RUB',factor:1,symbol:'₽',approximate:false};
 return {code,factor,symbol:SYMBOLS[code],approximate:true};
}
export function convertRubleAmount(amount,quote){
 const n=amount*quote.factor;
 return Number.isFinite(n)&&n>=0?n:null;
}

const DAY_MS=86400000;
export function usableRateSnapshot(data, now=Date.now()){
 const valid=validateRateSnapshot(data);
 if(!valid||!Number.isFinite(now))return null;
 const date=Date.parse(valid.rateDate+'T00:00:00Z');
 const checked=Date.parse(valid.checkedAt);
 // Bank of Russia publishes effective dates in Moscow time; tomorrow can be official.
 const today=Math.floor((now+3*3600000)/DAY_MS)*DAY_MS;
 if(new Date(date).toISOString().slice(0,10)!==valid.rateDate||
    date>today+DAY_MS||today-date>7*DAY_MS||
    checked>now+5*60000||now-checked>7*DAY_MS)return null;
 return Object.freeze({...valid,isStale:valid.isStale||today-date>3*DAY_MS});
}
export function preferRateSnapshot(previous,incoming,now=Date.now()){
 const next=usableRateSnapshot(incoming,now);
 const old=usableRateSnapshot(previous,now);
 if(!next)return old?Object.freeze({...old,isStale:true}):null;
 if(old&&(next.rateDate<old.rateDate||(next.rateDate===old.rateDate&&Date.parse(next.checkedAt)<Date.parse(old.checkedAt))))
  return Object.freeze({...old,isStale:true});
 return next;
}
export function formatRubleReference(code,snapshot,lang='en-US'){
 if(code==='RUB')return '1 RUB';
 const rate=snapshot?.rates?.[code];
 if(!CURRENCIES.includes(code)||typeof rate!=='number'||!Number.isFinite(rate)||rate<=0)return '—';
 const rubles=1/rate;
 if(!Number.isFinite(rubles))return '—';
 const fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:4,minimumFractionDigits:0});
 return '1 '+code+' ≈ '+fmt.format(rubles)+' RUB';
}
