import {test,expect} from '@playwright/test';

test.skip(!process.env.DC_STUDIO_PREVIEW,'Run against a locally hosted or approved preview');
test('Fillings has three catalogue prices after the public API loads',async({page})=>{
  const responsePromise=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()==='/api/service'&&r.request().method()==='GET');
  await page.goto('/pages/services/fillings.html');
  const response=await responsePromise;
  expect(response.ok()).toBeTruthy();
  const data=await response.json();
  const rows=data.filter(s=>s.pageUrl==='/pages/services/fillings.html'&&s.isActive!==false);
  for(const slot of [1,2,3])expect(rows.some(s=>s.sortOrder===slot&&Number.isFinite(s.priceFrom))).toBeTruthy();
  const cards=page.locator('.card--pricing .card__price');
  await expect(cards).toHaveCount(3);
  for(const i of [1,2]){
    await expect(cards.nth(i)).toHaveAttribute('data-live-price','true');
    await expect(cards.nth(i).locator('.amount')).not.toBeEmpty();
    await expect(cards.nth(i)).not.toHaveAttribute('data-price-kind','missing');
  }
});
