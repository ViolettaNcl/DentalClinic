import {test,expect} from '@playwright/test';
for(const width of [320,390,768,1280,1920])test('approved home composition '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');
 for(const selector of ['.ph-hero','.ph-feature-strip','#home-services','#home-technology','#home-doctors','#reviews-section','#home-faq'])await expect(page.locator(selector)).toHaveCount(1);
 await expect(page.locator('.ph-service-card')).toHaveCount(4);await expect(page.locator('.ph-doctor-card')).toHaveCount(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.locator('#home-faq summary').first().click();await expect(page.locator('#home-faq details').first()).toHaveAttribute('open','');
});

test('approved photos load and the feature strip remains in normal flow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const photos=page.locator('.ph-service-image img,.ph-tech-photo img,.ph-doctor-portrait img');
 await expect(photos).toHaveCount(7);
 for(const img of await photos.all()){await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(n=>n.complete&&n.naturalWidth>0)).toBe(true);}
 const hero=await page.locator('.ph-hero').boundingBox(),features=await page.locator('.ph-feature-strip').boundingBox();
 expect(features.y).toBeGreaterThanOrEqual(hero.y+hero.height-1);
 await expect(page.locator('#home-faq details')).toHaveCount(5);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
