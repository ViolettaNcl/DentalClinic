import {test,expect} from '@playwright/test';
const locales={ru:'Правовая информация',en:'Legal & privacy center',fr:'Centre juridique et confidentialité',el:'Νομικές πληροφορίες και απόρρητο',ar:'المركز القانوني والخصوصية'};
for(const [lang,title] of Object.entries(locales))test('legal page inherits '+lang,async({page})=>{
 await page.addInitScript(code=>{localStorage.setItem('site_lang',code);localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));},lang);
 await page.goto('/pages/legal.html#privacy');await expect(page.locator('h1')).toHaveText(title);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
 await expect(page.locator('.legal-doc')).toHaveCount(7);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await expect(page.locator('header .logo img')).toHaveAttribute('src','/assets/images/logo.jpg');
 await expect(page.locator('header #nav-menu')).toHaveCount(1);
 await expect(page.locator('.legal-quick-card')).toHaveCount(4);
 await page.locator('#lang-btn').click();
 await page.locator('#lang-dropdown [data-lang="'+(lang==='fr'?'ar':'fr')+'"]').click();
 await expect(page.locator('h1')).toHaveText(locales[lang==='fr'?'ar':'fr']);
 await page.locator('#legal-cookie-settings').click();await expect(page.locator('#dc-privacy-banner')).toBeVisible();
 await page.locator('[data-choice=essential]').click();await expect(page.locator('#dc-privacy-banner')).toBeHidden();
});

test.describe('structured footer and privacy preferences',()=>{
 for(const lang of ['ru','en','fr','el','ar'])test('footer layout and links '+lang,async({page})=>{
  await page.addInitScript(code=>{localStorage.setItem('site_lang',code);localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));},lang);
  await page.goto('/');const footer=page.locator('footer.dc-footer-enhanced');
  await expect(footer.locator('.dc-footer-actions a')).toHaveCount(2);
  await expect(footer.locator('.dc-footer-actions button')).toHaveCount(1);
  await expect(footer.locator('.dc-footer-preferences')).toHaveCount(0);
  await expect(footer.locator('.dc-footer-copyright')).toHaveCount(1);
  await footer.locator('.dc-footer-settings').scrollIntoViewIfNeeded();
  await expect(footer.locator('.dc-footer-brand img')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await footer.locator('.dc-footer-settings').click();
  await expect(page.locator('.dc-cookie-summary>div')).toHaveCount(2);
  await page.locator('[data-choice=essential]').click();
  await expect(page.locator('#dc-privacy-banner')).toBeHidden();
  await footer.locator('a[href="/pages/legal.html#privacy"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
  await expect(page.locator('#privacy')).toBeVisible();
 });
});

test('approved legal reference layout, expandable documents and footer data action',async({page})=>{
 await page.setViewportSize({width:1440,height:950});
 await page.addInitScript(()=>{localStorage.setItem('site_lang','ru');localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));});
 await page.goto('/pages/legal.html');
 await expect(page.locator('.legal-hero .legal-quick-card')).toHaveCount(4);
 await expect(page.locator('.legal-glass-shield')).toBeVisible();
 const back=await page.locator('.legal-breadcrumb').boundingBox(),badge=await page.locator('.legal-eyebrow').boundingBox();
 expect(badge.x-(back.x+back.width)).toBeGreaterThanOrEqual(10);
 const detail=page.locator('#terms details');
 await expect(detail).not.toHaveAttribute('open','');
 await page.locator('.legal-quick-card[href="#terms"]').click();
 await expect(detail).toHaveAttribute('open','');
 await page.locator('.dc-footer-contact').click();
 await expect(page).toHaveURL(/#rights$/);
 await expect(page.locator('#privacy-request-form')).toBeVisible();
});
test('approved layout fits mobile Arabic without clipped content',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(()=>{localStorage.setItem('site_lang','ar');localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));});
 await page.goto('/pages/legal.html');await expect(page.locator('html')).toHaveAttribute('dir','rtl');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await expect(page.locator('.dc-footer-contact')).toBeVisible();
});
