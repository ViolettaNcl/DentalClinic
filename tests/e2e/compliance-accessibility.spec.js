import {test,expect} from '@playwright/test';
const routes=["/","/pages/about.html","/pages/contact.html","/pages/doctors.html","/pages/services.html","/pages/services/bridges.html","/pages/services/cosmetic-treatments.html","/pages/services/crowns.html","/pages/services/extractions.html","/pages/services/fillings.html","/pages/services/implants.html","/pages/services/prosthetics.html","/pages/services/root-canal.html","/pages/legal.html"];
for(const route of routes)test('main landmark and skip link: '+route,async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()})));
 await page.goto(route);await expect(page.locator('main')).toHaveCount(1);const skip=page.locator('.dc-skip');await expect(skip).toHaveCount(1);
 await skip.focus();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();
});
