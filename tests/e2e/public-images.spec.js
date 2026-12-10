import {test,expect} from '@playwright/test';
const services=["bridges","cosmetic-treatments","crowns","extractions","fillings","implants","prosthetics","root-canal"];
test.describe('original photos render without animation scripts',()=>{
 test.use({javaScriptEnabled:false,reducedMotion:'reduce'});
 for(const [route,selector,count] of [
  ['/pages/about.html','.about-block img, .philosophy-image img',3],
  ['/pages/doctors.html','.doctor-card__photo img',2],
  ...services.map(s=>['/pages/services/'+s+'.html','.gallery-image img',4])
 ])test(route,async({page})=>{
  await page.goto(route,{waitUntil:'domcontentloaded'});
  const photos=page.locator(selector);await expect(photos).toHaveCount(count);
  for(const photo of await photos.all()){
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(()=>photo.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
    await expect.poll(()=>photo.evaluate(img=>{
      for(let node=img;node;node=node.parentElement){
        const css=getComputedStyle(node);
        if(css.display==='none'||css.visibility==='hidden'||Number(css.opacity)===0||/inset\(0(?:px|%)? 0(?:px|%)? 100%/.test(css.clipPath))return false;
      }return true;
    })).toBe(true);
  }
 });
});
test('a stale database portrait URL falls back to the original photo of the matched doctor',async({page})=>{
 await page.route('**/api/doctor',route=>route.fulfill({json:[
  {id:1,fullName:'Dr. Раис Наджиб'},
  {id:2,fullName:'Dr. Лилит Рейнер',photoUrl:'/assets/images/nonexistent-doctor-photo-test.jpg'}
 ]}));
 await page.route('**/assets/images/nonexistent-doctor-photo-test.jpg',route=>route.fulfill({status:404,body:''}));
 await page.goto('/pages/doctors.html');
 const photo=page.locator('.doctor-card[data-doctor-id="2"] .doctor-card__photo img');
 await photo.scrollIntoViewIfNeeded();
 await expect(photo).toHaveAttribute('src','/assets/images/Page_doctors/Doctor2.jpg');
 await expect.poll(()=>photo.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
});
