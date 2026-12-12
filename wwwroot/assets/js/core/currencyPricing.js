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
