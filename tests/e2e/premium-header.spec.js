import {test,expect} from '@playwright/test';
const synthetic={phone:'+7 (495) 555-01-02',address:'Demo address',hours:'09:00–18:00'};
for(const width of [320,390,768,1024,1280,1440,1920])test('premium header layout '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.route('**/api/clinic/profile',r=>r.fulfill({json:synthetic}));
 await page.goto('/');const header=page.locator('.dc-premium-header');await expect(header).toBeVisible();await expect(header.locator('.dc-utility-inner .dc-profile-phone')).toHaveAttribute('href','tel:+74955550102');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const controls=await header.locator('.header-container > .logo, .header-actions, .hamburger').evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>n.getBoundingClientRect().toJSON()));
 for(const r of controls){expect(r.left).toBeGreaterThanOrEqual(-1);expect(r.right).toBeLessThanOrEqual(width+1);}
 if(width>=1280){await expect(header.locator('#nav-menu')).toBeVisible();await expect(header.locator('.dc-desktop-book')).toBeVisible();await expect(header.locator('#nav-menu .dc-nav-link').first()).toHaveAttribute('aria-current','page');}
 else{const burger=header.locator('#hamburger');await expect(header.locator('#nav-menu')).toBeHidden();await burger.click();await expect(header.locator('#nav-menu')).toBeVisible();await expect(burger).toHaveAttribute('aria-expanded','true');await expect(header.locator('.dc-menu-book')).toBeVisible();await page.keyboard.press('Escape');await expect(header.locator('#nav-menu')).toBeHidden();await expect(burger).toBeFocused();}
});
test('mobile menu registration and Arabic layout',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.addInitScript(()=>localStorage.setItem('site_lang','ar'));await page.goto('/');await expect(page.locator('html')).toHaveAttribute('dir','rtl');await page.locator('#hamburger').click();await expect(page.locator('#nav-menu')).toBeVisible();await page.locator('#dc-mobile-auth .btn-signup').click();await expect(page.locator('#signup-modal')).toBeVisible();await expect(page.locator('#nav-menu')).toBeHidden();
});
