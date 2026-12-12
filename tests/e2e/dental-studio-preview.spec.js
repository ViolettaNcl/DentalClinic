import {test,expect} from '@playwright/test';
// Deliberately opt in: existing default Playwright target is stable production, not this branch.
test.skip(!process.env.DC_STUDIO_PREVIEW,'Run against a locally hosted or approved 2.0 preview');
test('studio anatomy, passport, smile, twin and analytics',async({page})=>{
  await page.goto('/pages/dental-studio.html');
  await page.locator('[data-open-panel="anatomy"]').click();
  await expect(page.locator('#studio-detail-dialog')).toBeVisible();
  await expect(page.locator('#studio-teeth button')).toHaveCount(32);
  await page.locator('#studio-tooth-select').selectOption('26');
  await expect(page.locator('#studio-tooth-label')).toContainText('26');
  await page.locator('#studio-layer').selectOption('pulp');
  await expect(page.locator('[data-tissue="enamel"]')).not.toBeChecked();
  await page.locator('#studio-reset').click();
  await expect(page.locator('#studio-layer')).toHaveValue('outer');
  await expect(page.locator('[data-tissue="enamel"]')).toBeChecked();
  await page.locator('#studio-dialog-close').click();
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
  await page.locator('[data-panel="passport"]').click();
  await expect(page.locator('#studio-card-passport')).toHaveAttribute('data-active','');
  await expect(page.locator('#studio-passport')).toBeVisible();
  await expect(page.locator('#studio-passport-teeth [data-tooth="26"]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.studio-feature')).toHaveCount(6);
  await expect(page.locator('.studio-feature[data-feature="smile"] .studio-primary')).toHaveAttribute('href','/pages/services/cosmetic-treatments.html#smile-meter');
  await expect(page.locator('#studio-braces')).toHaveCount(0);
  await page.locator('#studio-dialog-close').click();
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
  await page.locator('[data-panel="twin"]').click();
  await page.locator('#studio-rooms [data-room="imaging"]').click();
  await expect(page.locator('#studio-room-usage')).toContainText('0 / 1');
  await page.locator('#studio-dialog-close').click();
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
  await page.locator('[data-panel="analytics"]').click();
  await expect(page.locator('#studio-trend circle')).toHaveCount(14);
  await expect(page.locator('#studio-ring strong')).toHaveText('53%');
  await expect(page.locator('#studio-occupancy')).toHaveText('53%');
  await page.locator('#studio-dialog-close').click();
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
  await page.locator('[data-panel="vision"]').click();
  await page.locator('[data-vision-mode="experiment"]').click();
  await expect(page.locator('#vision-iou')).toContainText('%');
  await expect(page.locator('#vision-training-count')).toHaveText('48');
  await expect(page.locator('#vision-validation-count')).toHaveText('12');
  await page.locator('#vision-threshold').fill('100');
  await expect(page.locator('#vision-recall')).toHaveText('0.0%');
  await page.locator('#vision-reset').click();
  await expect(page.locator('#vision-threshold')).toHaveValue('50');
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

// This integration test requires WebGL in the target browser. It fails instead of accepting a poster.
test('local anatomy viewer renders geometry and switches real tissue visibility',async({page})=>{
  await page.goto('/pages/dental-studio.html');
  await page.locator('[data-open-panel="anatomy"]').click();
  const host=page.locator('#studio-model-host');
  await expect(host).toHaveAttribute('data-model-state','ready',{timeout:30000});
  await expect(host.locator('canvas')).toBeVisible();
  await expect(host).toHaveAttribute('data-model-file','layers/tooth-16.glb');
  await page.locator('#studio-tooth-select').selectOption('36');
  await expect(host).toHaveAttribute('data-model-file','layers/tooth-36.glb',{timeout:30000});
  await expect(host).toHaveAttribute('data-visible-tissues',/enamel/);
  await page.locator('[data-tissue="enamel"]').uncheck();
  await expect(host).not.toHaveAttribute('data-visible-tissues',/enamel/);
  await page.locator('#studio-section-toggle').uncheck();
  await expect(host).toHaveAttribute('data-cutaway','false');
});

test('published artwork is real WebP, not missing fallback paths',async({page,request})=>{
  for(const name of ['studio-hero.webp','molar-hero.webp','clinic-twin.webp','smile-preview.webp']){
    const response=await request.get('/assets/images/dental-studio/'+name);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('image/webp');
    expect((await response.body()).subarray(0,4).toString()).toBe('RIFF');
  }
  for(const width of [1440,1024,390]){
    await page.setViewportSize({width,height:900});
    await page.goto('/pages/dental-studio.html');
    await expect(page.locator('.studio-hero')).toBeVisible();
    await expect.poll(()=>page.locator('.studio-hero').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toContain('studio-hero.webp');
    await expect(page.locator('.studio-feature')).toHaveCount(6);
    await page.locator('#studio-card-twin .studio-cover').scrollIntoViewIfNeeded();
    await expect(page.locator('#studio-card-twin .studio-cover img')).toBeVisible();
    await expect.poll(()=>page.locator('#studio-card-twin .studio-cover img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
    await page.locator('[data-open-panel="twin"]').click();
    await page.locator('[data-twin-view="plan"]').click();
    await expect(page.locator('#studio-floorplan')).toBeVisible();
    await page.locator('[data-twin-view="photo"]').click();
    await expect(page.locator('#studio-twin-picture')).toBeVisible();
    await page.locator('#studio-dialog-close').click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  }
});

test('compact cards have equal desktop row height and open full tools without duplication',async({page})=>{
  for(const width of [1440,1280,1024,820,390,320]){
    await page.setViewportSize({width,height:900});
    await page.goto('/pages/dental-studio.html');
    await expect(page.locator('.studio-feature')).toHaveCount(6);
    await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
    await expect(page.locator('#studio-anatomy .studio-controls')).not.toBeVisible();
    const geometry=await page.locator('.studio-feature').evaluateAll(cards=>cards.map(c=>({height:c.getBoundingClientRect().height,width:c.getBoundingClientRect().width,scrollWidth:c.scrollWidth,clientWidth:c.clientWidth})));
    if(width>560)expect(Math.max(...geometry.map(x=>x.height))-Math.min(...geometry.map(x=>x.height))).toBeLessThan(3);
    expect(geometry.every(x=>x.scrollWidth<=x.clientWidth+2)).toBeTruthy();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
    await page.locator('[data-open-panel="anatomy"]').click();
    await expect(page.locator('#studio-detail-dialog')).toBeVisible();
    await expect(page.locator('#studio-dialog-body #studio-anatomy .studio-controls')).toBeVisible();
    await expect(page.locator('#studio-anatomy')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
    await expect(page.locator('#studio-card-anatomy #studio-anatomy')).toHaveCount(1);
  }
});

test('signature hero uses a single decorative background and fits responsive screens',async({page})=>{
  for(const width of [1920,1440,1280,1024,820,768,600,390,320]){
    await page.setViewportSize({width,height:900});
    await page.goto('/pages/dental-studio.html?v=20261213-8');
    await expect(page.locator('#studio-hero-title')).toBeVisible();
    await expect(page.locator('#studio-modules-title')).toBeVisible();
    await expect(page.locator('.studio-hero img,.studio-hero-art,.studio-hero-callouts')).toHaveCount(0);
    const g=await page.evaluate(()=>{
      const r=s=>{const x=document.querySelector(s).getBoundingClientRect();return {left:x.left,right:x.right,top:x.top,bottom:x.bottom,height:x.height};};
      const hero=document.querySelector('.studio-hero'),bg=getComputedStyle(hero,'::before');
      return {hero:r('.studio-hero'),copy:r('.studio-hero-copy'),actions:r('.studio-hero-actions'),nav:r('.studio-nav'),background:bg.backgroundImage,overflow:document.documentElement.scrollWidth>innerWidth+1};
    });
    expect(g.background).toContain('studio-hero.webp');
    expect(g.overflow).toBeFalsy();
    expect(g.hero.height).toBeLessThan(width>760?540:640);
    expect(g.actions.bottom).toBeLessThan(g.hero.bottom);
    expect(g.copy.left).toBeGreaterThanOrEqual(g.hero.left);
    expect(g.copy.right).toBeLessThanOrEqual(g.hero.right);
    expect(g.nav.top).toBeGreaterThan(g.hero.top);
  }
  await page.locator('[data-studio-launch="vision"]').click();
  await expect(page.locator('#studio-dialog-body #studio-vision')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
});

test('next image atlas, twin views and learned model use real local assets',async({page,request})=>{
 const names=['twin-perspective','twin-floor','analytics-art','vision-panorama','vision-cbct','vision-reference','vision-overlay','vision-jaw','vision-intraoral'];
 for(const name of names){const r=await request.get('/assets/images/dental-studio/next/'+name+'.webp');expect(r.ok()).toBeTruthy();expect((await r.body()).subarray(0,4).toString()).toBe('RIFF');}
 await page.goto('/pages/dental-studio.html');
 await page.locator('[data-open-panel="twin"]').click();
 await page.locator('[data-twin-view="top"]').click();
 await expect(page.locator('#twin-art')).toHaveAttribute('src',/twin-floor.webp/);
 await page.locator('[data-twin-view="3d"]').click();
 await expect(page.locator('#twin-webgl')).toHaveAttribute('data-state','ready',{timeout:30000});
 await expect(page.locator('#twin-webgl canvas')).toBeVisible();
 await page.locator('#studio-rooms [data-room="care"]').click();
 await expect(page.locator('#studio-room-usage')).toContainText('1 / 1');
 await page.locator('#studio-dialog-close').click();
 await page.locator('[data-open-panel="analytics"]').click();
 await expect(page.locator('#ml-mae')).toHaveText('0.00');
 await expect(page.locator('#ml-baseline-mae')).toHaveText('1.00');
 await expect(page.locator('#studio-forecast-total')).toHaveText('121');
 await page.locator('#studio-dialog-close').click();
 await page.locator('[data-open-panel="vision"]').click();
 await expect(page.locator('[data-atlas-src]')).toHaveCount(6);
 for(const key of ['visionCBCT','visionOverlayExample','visionIntraoral']){
  await page.locator('[data-atlas-key="'+key+'"]').click();
  await expect(page.locator('#vision-atlas-title')).toHaveAttribute('data-studio-text',key);
  await expect.poll(()=>page.locator('#vision-atlas-image').evaluate(i=>i.complete&&i.naturalWidth>0)).toBeTruthy();
 }
 await page.locator('[data-vision-mode="experiment"]').click();
 await expect(page.locator('#vision-source')).toBeVisible();
 await expect(page.locator('#vision-iou')).toContainText('%');
});

test('editorial gallery has six independent image covers, no squeezed working panels, and usable modal views',async({page})=>{
 for(const width of [1440,1024,768,560,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/pages/dental-studio.html?v=20261213-8');
  await expect(page.locator('.studio-cover img')).toHaveCount(6);
  await expect(page.locator('.studio-feature-media')).toHaveCount(5);
  await expect(page.locator('.studio-feature-media:visible')).toHaveCount(0);
  for(const img of await page.locator('.studio-cover img').all()){
   await img.scrollIntoViewIfNeeded();await expect.poll(()=>img.evaluate(i=>i.complete&&i.naturalWidth>0)).toBeTruthy();
  }
  const sizes=await page.locator('.studio-cover').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return [r.width,r.height]}));
  expect(Math.max(...sizes.map(s=>s[1]))-Math.min(...sizes.map(s=>s[1]))).toBeLessThan(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
  await page.locator('[data-open-panel="vision"]').click();
  await expect(page.locator('#studio-vision-atlas')).toBeVisible();
  await expect(page.locator('#studio-vision-experiment')).not.toBeVisible();
  await page.locator('[data-vision-mode="experiment"]').click();
  await expect(page.locator('#vision-source')).toBeVisible();
  await page.locator('[data-vision-mode="atlas"]').click();
  await expect(page.locator('#vision-atlas-image')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#studio-detail-dialog')).not.toBeVisible();
  await expect(page.locator('.studio-feature-media:visible')).toHaveCount(0);
 }
});

test('hero artwork uses contain, without a clipped zoom or separate image panel',async({page})=>{
 for(const width of [1920,1440,1024,768,600,390,320]){
  await page.setViewportSize({width,height:900});
  await page.goto('/pages/dental-studio.html?v=20261213-8');
  const g=await page.locator('.studio-hero').evaluate(el=>{
   const style=getComputedStyle(el,'::before');
   const rect=el.getBoundingClientRect();
   return {size:style.backgroundSize,position:style.backgroundPosition,artWidth:parseFloat(style.width),artHeight:parseFloat(style.height),heroWidth:rect.width,heroHeight:rect.height};
  });
  expect(g.size).toBe('contain');
  expect(g.artWidth).toBeLessThanOrEqual(g.heroWidth+1);
  expect(g.artHeight).toBeLessThanOrEqual(g.heroHeight+1);
  expect(await page.locator('.studio-hero img').count()).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
