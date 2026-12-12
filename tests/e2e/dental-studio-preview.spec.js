import {test,expect} from '@playwright/test';
// Deliberately opt in: existing default Playwright target is stable production, not this branch.
test.skip(!process.env.DC_STUDIO_PREVIEW,'Run against a locally hosted or approved 2.0 preview');
test('studio anatomy, passport, smile, twin and analytics',async({page})=>{
  await page.goto('/pages/dental-studio.html');
  await expect(page.locator('#studio-teeth button')).toHaveCount(32);
  await page.locator('#studio-teeth button[data-tooth="26"]').click();
  await expect(page.locator('#studio-tooth-label')).toContainText('26');
  await page.locator('#studio-layer').selectOption('pulp');
  await page.locator('#studio-reset').click();
  await expect(page.locator('#studio-layer')).toHaveValue('outer');
  await page.locator('[data-panel="passport"]').click();
  await expect(page.locator('#studio-passport')).toBeVisible();
  await expect(page.locator('#studio-passport-teeth [data-tooth="26"]')).toHaveAttribute('aria-pressed','true');
  await page.locator('[data-panel="smile"]').click();
  await page.locator('#studio-braces').check();
  await expect(page.locator('#studio-smile-preview rect')).toHaveCount(31);
  await page.locator('[data-panel="twin"]').click();
  await page.locator('[data-room="imaging"]').click();
  await expect(page.locator('#studio-room-usage')).toContainText('0 / 1');
  await page.locator('[data-panel="analytics"]').click();
  await expect(page.locator('#studio-bars .studio-bar')).toHaveCount(14);
  await expect(page.locator('#studio-occupancy')).toHaveText('53%');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test('studio is reachable from services and supports RTL',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('site_lang','ar'));
  await page.goto('/pages/services.html');
  await page.locator('a[href="/pages/dental-studio.html"]').click();
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  await expect(page.locator('h1')).toContainText('الابتسامة');
  await expect(page.locator('#studio-teeth')).toHaveAttribute('dir','ltr');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
