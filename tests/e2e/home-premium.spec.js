import {test,expect} from '@playwright/test';
for(const width of [320,390,768,1280,1920])test('approved home composition '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');
 for(const selector of ['.ph-hero','.ph-feature-strip','#home-services','#home-technology','#home-doctors','#reviews-section','#home-faq'])await expect(page.locator(selector)).toHaveCount(1);
 await expect(page.locator('.ph-service-card')).toHaveCount(4);await expect(page.locator('.ph-doctor-card')).toHaveCount(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.locator('#home-faq summary').first().click();await expect(page.locator('#home-faq details').first()).toHaveAttribute('open','');
});
