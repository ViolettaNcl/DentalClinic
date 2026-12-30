import {test,expect} from '@playwright/test';
import {isolateBrowser} from './fixtures.js';

test('Denta OS opens exact public module, tooth and tissue; guided tour and passport filter work',async({page})=>{
 await isolateBrowser(page,'en');
 await page.goto('/pages/dental-studio.html?panel=anatomy&tooth=36&layer=pulp');
 await expect(page.locator('#studio-detail-dialog')).toBeVisible();
 await expect(page.locator('#studio-tooth-select')).toHaveValue('36');
 await expect(page.locator('#studio-layer')).toHaveValue('pulp');
 await expect(page.locator('[data-tissue="enamel"]')).not.toBeChecked();
 await page.locator('#studio-dialog-close').click();
 await page.locator('#os-tour-start').click();
 await expect(page.locator('#studio-anatomy')).toBeVisible();
 await page.locator('#studio-dialog-close').click();
 await page.locator('#os-tour-start').click();
 await expect(page.locator('#studio-passport')).toBeVisible();
 await page.locator('#studio-passport-teeth [data-tooth="26"]').click();
 await page.locator('#os-passport-filter').check();
 await expect(page.locator('#studio-timeline li')).toHaveCount(2);
 await page.evaluate(()=>{window.print=()=>{};});
 await page.locator('#os-passport-print').click();
 await expect(page.locator('.denta-print-sheet')).toContainText('DC-002');
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await expect(page.locator('.denta-print-sheet')).toHaveCount(0);
});

test('Denta OS simulation and vision comparison are interactive on mobile RTL',async({page})=>{
 await isolateBrowser(page,'ar');
 await page.setViewportSize({width:390,height:844});
 await page.goto('/pages/dental-studio.html?panel=twin');
 await expect(page.locator('#studio-twin')).toBeVisible();
 await page.locator('#os-visits').fill('30');
 await page.locator('#os-chairs').selectOption('1');
 await page.locator('#os-duration').selectOption('60');
 await page.locator('#os-clock').fill('40');
 await expect(page.locator('#os-now-arrived')).toHaveText('30');
 await expect(page.locator('#os-now-waiting')).not.toHaveText('0');
 await expect(page.locator('#os-queue-chart div')).toHaveCount(11);
 await page.locator('#studio-dialog-close').click();
 await page.locator('[data-os-launch="panel=vision"]').click();
 await expect(page.locator('#studio-vision-experiment')).toBeVisible();
 await expect(page.locator('#os-vision-metrics tr')).toHaveCount(8);
 await expect(page.locator('#os-vision-loss li')).toHaveCount(12);
 await page.locator('#os-vision-threshold').fill('0');
 await expect(page.locator('#os-vision-threshold-value')).toHaveText('0');
 await expect(page.locator('#os-vision-metrics tr').nth(6).locator('td').nth(2)).toHaveText('0');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
