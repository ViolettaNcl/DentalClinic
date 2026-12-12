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

for(const width of [1280,1440,1920,2560])for(const lang of ['en','ru','fr','el','ar'])test('fluid desktop navigation '+width+' '+lang,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.addInitScript(lang=>localStorage.setItem('site_lang',lang),lang);
 await page.goto('/');await expect(page.locator('html')).toHaveAttribute('lang',lang);
 const header=page.locator('.dc-premium-header');await expect(header).toBeVisible();
 const metrics=await header.evaluate(h=>{
  const row=h.querySelector('.header-container'),nav=h.querySelector('#nav-menu'),list=nav.querySelector('ul'),logo=h.querySelector('.logo'),actions=h.querySelector('.header-actions');
  const box=e=>e.getBoundingClientRect().toJSON();
  const links=[...list.querySelectorAll(':scope > li:not(#cabinet-link) > a')].map(e=>({...box(e),font:parseFloat(getComputedStyle(e).fontSize),scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}));
  return {row:box(row),nav:box(nav),list:box(list),logo:box(logo),actions:box(actions),links,rtl:document.documentElement.dir==='rtl'};
 });
 expect(metrics.links).toHaveLength(5);
 expect(metrics.row.width).toBeGreaterThanOrEqual(width-2);
 expect(metrics.list.width).toBeGreaterThanOrEqual(metrics.nav.width-2);
 const occupied=metrics.links.reduce((sum,r)=>sum+r.width,0);
 expect(occupied/metrics.nav.width).toBeGreaterThan(.85);
 for(const link of metrics.links){
  expect(link.font).toBeGreaterThanOrEqual(16);
  if(width>=1920)expect(link.font).toBeGreaterThanOrEqual(20);
  expect(link.left).toBeGreaterThanOrEqual(metrics.nav.left-1);
  expect(link.right).toBeLessThanOrEqual(metrics.nav.right+1);
  expect(link.scrollWidth).toBeLessThanOrEqual(link.clientWidth+2);
 }
 const boxes=[metrics.logo,metrics.nav,metrics.actions].sort((a,b)=>a.left-b.left);
 for(let i=1;i<boxes.length;i++)expect(boxes[i].left).toBeGreaterThanOrEqual(boxes[i-1].right-1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

for(const path of ['/','/pages/about.html','/pages/doctors.html','/pages/contact.html','/pages/services.html'])for(const width of [390,1920])test('compact directional header '+path+' '+width,async({page})=>{
 await page.setViewportSize({width,height:800});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/clinic/profile',r=>r.fulfill({json:synthetic}));
 await page.goto(path);
 const header=page.locator('.dc-premium-header');
 await expect(header).toBeVisible();
 await expect(header.locator('.dc-utility-inner .dc-profile-phone')).toHaveAttribute('href','tel:+74955550102');
 const height=await header.evaluate(h=>h.offsetHeight);
 if(width===1920)expect(height).toBeLessThanOrEqual(118);
 const offset=await page.evaluate(()=>getComputedStyle(document.body).paddingTop);
 await page.evaluate(()=>{const spacer=document.createElement('div');spacer.style.height='1500px';document.body.append(spacer);});
 await page.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
 await expect(header).toHaveClass(/dc-scroll-hidden/);
 await expect.poll(()=>header.evaluate(h=>h.getBoundingClientRect().bottom)).toBeLessThanOrEqual(0);
 await page.evaluate(()=>window.scrollTo({top:450,behavior:'instant'}));
 await expect(header).not.toHaveClass(/dc-scroll-hidden/);
 await expect.poll(()=>header.evaluate(h=>h.getBoundingClientRect().top)).toBe(0);
 expect(await page.evaluate(()=>getComputedStyle(document.body).paddingTop)).toBe(offset);
 if(width===390){
  await header.locator('#hamburger').click();
  await expect(header.locator('#nav-menu')).toBeVisible();
  await expect(header).not.toHaveClass(/dc-scroll-hidden/);
  await page.keyboard.press('Escape');
 }
});
