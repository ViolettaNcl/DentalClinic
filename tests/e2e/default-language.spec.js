import {test,expect} from '@playwright/test';
test('first visit defaults to English; explicit language persists',async({page})=>{
 await page.goto('/');await expect(page.locator('html')).toHaveAttribute('lang','en');
 await expect(page.locator('#lang-btn .lang-btn__label')).toHaveText('EN');
 await expect(page.locator('.hero h1 [data-i18n="hero_title"]')).toHaveText('Advanced Dentistry.');
 await page.locator('#lang-btn').click();await page.locator('#lang-dropdown [data-lang="ru"]').click();
 await expect(page.locator('html')).toHaveAttribute('lang','ru');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','ru');await expect(page.locator('#lang-btn .lang-btn__label')).toHaveText('РУ');
});
