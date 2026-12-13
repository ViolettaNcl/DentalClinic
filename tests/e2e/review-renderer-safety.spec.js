import {test,expect} from '@playwright/test';
import {isolateBrowser,LOCAL_BROWSER_ORIGIN} from '../local-browser/fixtures.js';

test('review text and translations round-trip as literal text without injected attributes',async({page,baseURL})=>{
    if(baseURL===LOCAL_BROWSER_ORIGIN)await isolateBrowser(page,'en');
    const original = 'Synthetic " data-dc-probe="sentinel <b>literal</b> & apostrophe \'';
    const translated = 'Translated <em>literal</em> & "quotes"';
    await page.addInitScript(()=>{
        localStorage.setItem('site_lang','en');
        localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));
    });
    await page.route('**/api/review/approved',route=>route.fulfill({json:{
        average:5,count:1,reviews:[{id:78901,patientName:'Synthetic <Tester>',rating:5,text:original,createdAt:'2026-12-01T10:00:00Z'}]
    }}));
    let calls=0;
    await page.route('**/api/review/translate',async route=>{
        calls++;
        expect(route.request().method()).toBe('POST');
        expect(route.request().postDataJSON()).toEqual({reviewId:'78901',targetLang:'en'});
        await route.fulfill({json:{text:translated}});
    });
    await page.goto('/');
    const card=page.locator('#reviews-track .review-card');
    const text=card.locator('[data-review-text-id="78901"]');
    await expect(card).toHaveCount(1);
    await expect(text).toHaveAttribute('data-original-text',original);
    await expect(text).toHaveText(original);
    await expect(card.locator('.review-name')).toHaveText('Synthetic <Tester>');
    await expect(card.locator('[data-dc-probe], b, em')).toHaveCount(0);
    const button=card.locator('.review-translate-btn');
    await button.click();
    await expect(text).toHaveText(translated);
    await expect(card.locator('em')).toHaveCount(0);
    await button.click();
    await expect(text).toHaveText(original);
    expect(calls).toBe(1);
});
