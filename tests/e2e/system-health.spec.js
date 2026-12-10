import {test,expect} from '@playwright/test';
test('system health does not reveal metrics when unauthorized',async({page})=>{
 await page.route('**/api/system-health',route=>route.fulfill({status:403,contentType:'application/json',body:'{}'}));
 await page.goto('/pages/system-health.html');await expect(page.locator('#health-data')).toBeHidden();
 await page.locator('#health-load').click();await expect(page.locator('#health-status')).not.toBeEmpty();await expect(page.locator('#health-load')).toBeEnabled();await expect(page.locator('#health-data')).toBeHidden();
});
test('system health renders Arabic direction and bounded aggregate response',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('site_lang','ar'));
 await page.route('**/api/system-health',route=>route.fulfill({json:{generatedAt:'2026-12-10T12:00:00Z',queryElapsedMs:10,summary:{patients:2},settings:{cleanupEnabled:false},signals:[{code:'duplicateExactSlots',count:1,severity:'critical'}]}}));
 await page.setViewportSize({width:390,height:844});await page.goto('/pages/system-health.html');await expect(page.locator('html')).toHaveAttribute('dir','rtl');await page.locator('#health-load').click();await expect(page.locator('#health-data')).toBeVisible();await expect(page.locator('#health-signals li')).toHaveCount(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
