import {test,expect} from '@playwright/test';
for(const width of [390,768,1440])test('editorial service catalogue preserves all links and images '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.addInitScript(()=>{localStorage.setItem('site_lang','en');localStorage.setItem('dc_display_currency','RUB');});
 await page.route('**/api/service',r=>r.fulfill({json:[{pageUrl:'/pages/services/implants.html',priceFrom:35000,isActive:true}]}));
 await page.goto('/pages/services.html');
 const cards=page.locator('.dc-service-card');
 await expect(cards).toHaveCount(8);await expect(page.locator('.tech-card')).toHaveCount(4);
 await expect(page.locator('#implants .card__live-price')).toContainText('35,000');
 const images=page.locator('.dc-service-photo img,.dc-tech-photo img');
 await expect(images).toHaveCount(12);
 for(const img of await images.all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(e=>e.complete&&e.naturalWidth>0)).toBe(true);}
 expect(await cards.evaluateAll(items=>items.every(c=>c.scrollWidth<=c.clientWidth+1))).toBe(true);
 await expect(page.locator('#implants a')).toHaveAttribute('href','/pages/services/implants.html');
 await expect(page.locator('#dc-currency-toggle')).toBeVisible();
});
