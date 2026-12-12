import {test,expect} from '@playwright/test';
for(const width of [390,1440,1920])test('map-first contact layout and explicit opt-in '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.addInitScript(()=>localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()})));
 await page.route('**/api/clinic/profile',r=>r.fulfill({json:{address:'Test clinic address',phone:'+7 (495) 555-01-02',hours:'09:00–18:00',hasCoordinates:true,latitude:48.7,longitude:44.5}}));
 let requests=0;
 await page.route('https://yandex.ru/map-widget/**',r=>{requests++;return r.fulfill({contentType:'text/html',body:'<html><body>Map widget test</body></html>'});});
 await page.goto('/pages/contact.html');
 const section=page.locator('.ai-location-section'),gate=page.locator('#dc-map-gate'),frame=section.locator('iframe'),canvas=page.locator('#clinic-map-interaction-zone');
 await expect(section).toBeVisible();await expect(gate).toBeVisible();
 await expect(page.locator('#dc-map-gate-address')).toContainText('Test clinic address');
 expect(await frame.getAttribute('src')).toBeNull();expect(requests).toBe(0);
 await page.locator('#dc-map-activate').click();
 await expect(gate).toBeHidden();await expect(frame).toBeVisible();await expect(frame).toHaveAttribute('src',/yandex\.ru\/map-widget/);
 await expect.poll(()=>requests).toBeGreaterThan(0);
 const map=await canvas.boundingBox(),studio=await page.locator('#route-companion').boundingBox();
 expect(map.width).toBeGreaterThan(width*.85);expect(studio.y).toBeGreaterThanOrEqual(map.y+map.height-1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
