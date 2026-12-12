import test from 'node:test';
import assert from 'node:assert/strict';
import {validateRateSnapshot,currencyQuote,convertRubleAmount} from '../../wwwroot/assets/js/core/currencyPricing.js';
import {formatDetailServicePrice} from '../../wwwroot/assets/js/managers/public/serviceDetailPricing.js';
import {formatStartingPrice} from '../../wwwroot/assets/js/managers/public/servicePriceSummary.js';
const raw={base:'RUB',source:'CBR',rateDate:'2026-12-12',checkedAt:'2026-12-12T10:00:00Z',isStale:false,rates:{RUB:1,USD:.0125,EUR:.01,DZD:1.6}};
const s=validateRateSnapshot(raw);
test('all four currencies convert from the canonical RUB amount',()=>{
 for(const [code,expected] of Object.entries({RUB:10000,USD:125,EUR:100,DZD:16000}))
  assert.equal(convertRubleAmount(10000,currencyQuote(code,s)),expected);
});
test('exact, ranged and starting prices use the same conversion',()=>{
 const usd=currencyQuote('USD',s),dzd=currencyQuote('DZD',s);
 assert.equal(formatDetailServicePrice({priceFrom:10000,priceTo:20000},'en',usd),'≈ 125–250 $');
 assert.equal(formatDetailServicePrice({priceFrom:10000,priceTo:10000},'en',dzd),'≈ 16,000 DZD');
 assert.equal(formatStartingPrice(10000,'en',usd),'from ≈ 125 $');
 assert.equal(formatStartingPrice(10000,'en',currencyQuote('RUB',s)),'from 10,000 ₽');
});
test('invalid or absent quotes cannot masquerade as foreign prices',()=>{
 for(const rates of [{...raw.rates,DZD:0},{...raw.rates,USD:NaN},{...raw.rates,RUB:2},{RUB:1,USD:1,EUR:1}])assert.equal(validateRateSnapshot({...raw,rates}),null);
 assert.equal(currencyQuote('DZD',null).code,'RUB');
 assert.equal(currencyQuote('BTC',s).code,'RUB');
 assert.equal(formatStartingPrice(null,'en',currencyQuote('EUR',s)),'');
 assert.equal(formatDetailServicePrice({priceFrom:100,priceTo:99},'en',currencyQuote('EUR',s)),'');
});
