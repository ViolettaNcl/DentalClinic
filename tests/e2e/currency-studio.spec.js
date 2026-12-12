import {test,expect} from '@playwright/test';
const rate={base:'RUB',source:'CBR',rateDate:new Date().toISOString().slice(0,10),checkedAt:new Date().toISOString(),isStale:false,rates:{RUB:1,USD:.0125,EUR:.01,DZD:1.6}};
const services=[{id:1,pageUrl:'/pages/services/implants.html',sortOrder:1,priceFrom:10000,priceTo:20000,isActive:true}];
test('currency choice persists between catalogue and treatment page',async({page})=>{
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.addInitScript(()=>localStorage.setItem('site_lang','en'));
 await page.goto('/pages/services.html');
 await page.locator('#dc-currency-toggle').click();
 const usd=page.locator('.dc-currency-option').filter({has:page.locator('strong',{hasText:'USD'})});
 await usd.click();await expect(usd).toHaveAttribute('aria-pressed','true');
 await page.keyboard.press('Escape');await expect(page.locator('#dc-currency-studio')).toBeHidden();
 await expect(page.locator('#implants .card__live-price')).toContainText('125 $');
 await page.goto('/pages/services/implants.html');
 await expect(page.locator('.card__price').first().locator('.dc-price-number').nth(0)).toHaveText('≈ 125');
 await expect(page.locator('.card__price').first().locator('.dc-price-number').nth(1)).toHaveText('250');
 await expect(page.locator('.card__price .currency').first()).toHaveText('$');
 await page.locator('#dc-currency-toggle').click();
 const dzd=page.locator('.dc-currency-option').filter({has:page.locator('strong',{hasText:'DZD'})});
 await dzd.click();await expect(page.locator('.card__price .currency').first()).toHaveText('DZD');
 await expect(page.locator('.card__price').first().locator('.dc-price-number').nth(0)).toHaveText('≈ 16,000');
 await expect(page.locator('.card__price').first().locator('.dc-price-number').nth(1)).toHaveText('32,000');
});
test('offline rates keep ruble pricing',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dc_display_currency','EUR'));
 await page.route('**/api/currency/rates',r=>r.fulfill({status:503,json:{}}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.goto('/pages/services/implants.html');
 await expect(page.locator('.dc-currency-studio')).toHaveClass(/dc-currency-stale/);
 await expect(page.locator('.card__price .currency').first()).toHaveText('₽');
});

for(const width of [390,1440])test('currency drawer is opt-in and does not change document layout '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.addInitScript(()=>localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()})));
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.goto('/pages/services/implants.html');
 const trigger=page.locator('#dc-currency-toggle'),drawer=page.locator('#dc-currency-studio');
 await expect(drawer).toBeHidden();await expect(trigger).toHaveAttribute('aria-expanded','false');
 await trigger.scrollIntoViewIfNeeded();
 const height=await page.evaluate(()=>document.documentElement.scrollHeight);
 await trigger.click();await expect(drawer).toBeVisible();await expect(trigger).toHaveAttribute('aria-expanded','true');
 await expect(drawer.locator('.dc-currency-option')).toHaveCount(4);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.keyboard.press('Escape');await expect(drawer).toBeHidden();await expect(trigger).toBeFocused();
 expect(await page.evaluate(()=>document.documentElement.scrollHeight)).toBe(height);
 await trigger.click();await drawer.locator('.dc-currency-close').click();await expect(drawer).toBeHidden();
});

test('pricing notice stays compact until explicitly opened',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()})));
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.goto('/pages/services/implants.html');
 const note=page.locator('details.dc-price-disclosure'),summary=note.locator('summary'),body=note.locator('.dc-price-details');
 await expect(note).toBeVisible();await expect(body).toBeHidden();
 await expect(note.locator('[data-i18n="compliance_price_short"]')).toBeVisible();
 await summary.click();await expect(body).toBeVisible();await expect(body.locator('a')).toHaveAttribute('href','/pages/legal.html#refunds');
 await summary.click();await expect(body).toBeHidden();await expect(page.locator('#dc-currency-toggle')).toBeVisible();
});

const detailPages=['implants','bridges','crowns','cosmetic-treatments','extractions','fillings','prosthetics','root-canal'];
for(const width of [320,390,768,1024,1440,1920])test('full pricing cards without overflow '+width,async({page})=>{
 test.setTimeout(180000);
 await page.setViewportSize({width,height:900});
 await page.addInitScript(()=>{
  localStorage.setItem('site_lang','en');
  localStorage.setItem('dc_display_currency','DZD');
  localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));
 });
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 for(const name of detailPages){
  const url='/pages/services/'+name+'.html';
  await page.route('**/api/service',r=>r.fulfill({json:Array.from({length:4},(_,i)=>({id:i+1,pageUrl:url,sortOrder:i+1,priceFrom:1234567.89+i*100000,priceTo:9876543.21+i*100000,isActive:true}))}));
  await page.goto(url);
  const cards=page.locator('.card--pricing');
  await expect(cards.first().locator('.currency')).toHaveText('DZD');
  await expect(cards.first().locator('.dc-price-number')).toHaveCount(2);
  await cards.first().scrollIntoViewIfNeeded();
  expect(await cards.evaluateAll(items=>items.every(c=>{
   const price=c.querySelector('.card__price'), a=c.querySelector('.amount');
   return c.scrollWidth<=c.clientWidth+1&&price.scrollWidth<=price.clientWidth+1&&a.scrollWidth<=a.clientWidth+1&&[...a.querySelectorAll('.dc-price-number')].every(n=>n.scrollWidth<=n.clientWidth+1);
  }))).toBe(true);
  const boxes=await cards.evaluateAll(items=>items.map(c=>({x:c.offsetLeft,y:c.offsetTop,w:c.offsetWidth,h:c.offsetHeight})));
  if(width<=640)expect(new Set(boxes.map(b=>b.y)).size).toBe(boxes.length);
  await page.unroute('**/api/service');
 }
});

test('retains recent reference rates across pages and marks fallback as stale',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('site_lang','en');localStorage.setItem('dc_display_currency','DZD');localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));});
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.goto('/pages/services/implants.html');
 await expect(page.locator('.card__price .currency').first()).toHaveText('DZD');
 await page.unroute('**/api/currency/rates');
 await page.route('**/api/currency/rates',r=>r.fulfill({status:503,json:{}}));
 await page.reload();
 await expect(page.locator('#dc-currency-toggle')).toHaveClass(/dc-currency-old/);
 await expect(page.locator('.card__price .currency').first()).toHaveText('DZD');
 await page.locator('#dc-currency-toggle').click();
 await expect(page.locator('.dc-currency-status')).toContainText('Last available rate');
});
test('Arabic pricing supports RTL with separate numeric range endpoints',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.addInitScript(()=>{localStorage.setItem('site_lang','ar');localStorage.setItem('dc_display_currency','DZD');localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));});
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.goto('/pages/services/implants.html');
 const price=page.locator('.card__price').first();
 await expect(price.locator('.dc-price-number')).toHaveCount(2);
 await expect(price.locator('.currency')).toHaveText('DZD');
 expect(await price.locator('.amount').evaluate(e=>getComputedStyle(e).direction)).toBe('ltr');
 await page.locator('#dc-currency-toggle').click();
 await expect(page.locator('#dc-currency-studio')).toHaveAttribute('dir','rtl');
 await page.keyboard.press('Escape');
 await expect(page.locator('#dc-currency-studio')).toBeHidden();
});
