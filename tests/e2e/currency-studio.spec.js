import {test,expect} from '@playwright/test';
const rate={base:'RUB',source:'CBR',rateDate:'2026-12-12',checkedAt:'2026-12-12T10:00:00Z',isStale:false,rates:{RUB:1,USD:.0125,EUR:.01,DZD:1.6}};
const services=[{id:1,pageUrl:'/pages/services/implants.html',sortOrder:1,priceFrom:10000,priceTo:20000,isActive:true}];
test('currency choice persists between catalogue and treatment page',async({page})=>{
 await page.route('**/api/currency/rates',r=>r.fulfill({json:rate}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.addInitScript(()=>localStorage.setItem('site_lang','en'));
 await page.goto('/pages/services.html');
 const usd=page.locator('.dc-currency-option').filter({has:page.locator('strong',{hasText:'USD'})});
 await usd.click();await expect(usd).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#implants .card__live-price')).toContainText('125 $');
 await page.goto('/pages/services/implants.html');
 await expect(page.locator('.card__price').first()).toContainText('125–250');
 await expect(page.locator('.card__price .currency').first()).toHaveText('$');
 const dzd=page.locator('.dc-currency-option').filter({has:page.locator('strong',{hasText:'DZD'})});
 await dzd.click();await expect(page.locator('.card__price .currency').first()).toHaveText('DZD');
 await expect(page.locator('.card__price .amount').first()).toContainText('16,000–32,000');
});
test('offline rates keep ruble pricing',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dc_display_currency','EUR'));
 await page.route('**/api/currency/rates',r=>r.fulfill({status:503,json:{}}));
 await page.route('**/api/service',r=>r.fulfill({json:services}));
 await page.goto('/pages/services/implants.html');
 await expect(page.locator('.dc-currency-studio')).toHaveClass(/dc-currency-stale/);
 await expect(page.locator('.card__price .currency').first()).toHaveText('₽');
});
