import {test,expect} from '@playwright/test';
import {isolateBrowser} from './fixtures.js';

const pages=['implants','bridges','crowns','cosmetic-treatments','extractions','fillings','prosthetics','root-canal'];
const scenarios=[
    {width:320,lang:'en'},{width:390,lang:'ar'},{width:768,lang:'fr'},
    {width:1024,lang:'el'},{width:1440,lang:'ru'},{width:1440,lang:'en'}
];
const data=pageUrl=>[
    {id:1,pageUrl,sortOrder:1,priceFrom:1234567.89,priceTo:1234567.89,isActive:true},
    {id:2,pageUrl,sortOrder:2,priceFrom:1234567.89,priceTo:9876543.21,isActive:true},
    // Slot 3 intentionally omitted to verify missing data is not rendered as zero.
    {id:4,pageUrl,sortOrder:4,priceFrom:9876543.21,priceTo:null,isActive:true}
];

for(const {width,lang} of scenarios)test('actual pricing geometry: '+lang+' at '+width+'px',async({page})=>{
    test.setTimeout(180000);
    await page.setViewportSize({width,height:900});
    await isolateBrowser(page,lang);
    let currentPath;
    await page.route('**/api/service',route=>route.fulfill({json:data(currentPath)}));
    for(const name of pages){
        currentPath='/pages/services/'+name+'.html';
        await test.step(name,async()=>{
            await page.goto(currentPath,{waitUntil:'domcontentloaded'});
            await expect(page.locator('html')).toHaveAttribute('lang',lang);
            await expect(page.locator('html')).toHaveAttribute('dir',lang==='ar'?'rtl':'ltr');
            const grid=page.locator('.card-grid--pricing');
            await expect(grid).toHaveCount(1);
            const cards=grid.locator('.card--pricing'),prices=cards.locator('.card__price');
            const count=await cards.count();
            expect(count).toBeGreaterThanOrEqual(3);
            await expect(prices.nth(0)).toHaveAttribute('data-live-price','true');
            await expect(prices.nth(0)).toHaveAttribute('data-price-kind','exact');
            await expect(prices.nth(1)).toHaveAttribute('data-live-price','true');
            await expect(prices.nth(1)).toHaveAttribute('data-price-kind','range');
            await expect(prices.nth(1).locator('.dc-price-number')).toHaveCount(2);
            const expected=await page.evaluate(code=>{
                const locale={en:'en-US',ru:'ru-RU',fr:'fr-FR',el:'el-GR',ar:'ar'}[code];
                const fmt=new Intl.NumberFormat(locale,{maximumFractionDigits:2});
                return [fmt.format(1234567.89),fmt.format(9876543.21)];
            },lang);
            await expect(prices.nth(1).locator('.dc-price-number')).toHaveText(expected);
            await expect(prices.nth(2)).toHaveAttribute('data-price-kind','missing');
            await expect(prices.nth(2).locator('.amount')).toBeEmpty();
            await expect(prices.nth(2).locator('.dc-price-kind')).toHaveAttribute('data-i18n','compliance_price_missing');
            if(count>3)await expect(prices.nth(3)).toHaveAttribute('data-price-kind','from');
            await grid.scrollIntoViewIfNeeded();
            await page.evaluate(()=>document.fonts.ready);
            await expect.poll(()=>cards.evaluateAll((items,viewport)=>{
                const issues=[],rows=[];
                const rect=element=>element.getBoundingClientRect();
                const close=(a,b)=>Math.abs(a-b)<=2;
                const visible=element=>element&&element.getClientRects().length>0;
                for(let i=0;i<items.length;i++){
                    const card=items[i],c=rect(card);
                    const header=card.querySelector('.card__header'),price=card.querySelector('.card__price'),
                        list=card.querySelector('.card__list'),cta=card.querySelector(':scope > .btn-primary');
                    if(!header||!price||!list||!cta){issues.push('missing region '+i);continue;}
                    if(getComputedStyle(card).display!=='grid'||!getComputedStyle(card).gridTemplateRows.includes('subgrid'))issues.push('subgrid inactive '+i);
                    const boxes=[header,price,list,cta].map(rect);
                    for(let k=0;k<boxes.length;k++){
                        const b=boxes[k];
                        if(b.left<c.left-2||b.right>c.right+2||b.top<c.top-2||b.bottom>c.bottom+2)issues.push('region outside card '+i+':'+k);
                        if(k&&b.top<boxes[k-1].bottom-2)issues.push('region overlap '+i+':'+k);
                    }
                    const bounded=[card,header,price,list,cta,...price.querySelectorAll('.amount,.dc-price-number,.dc-price-currency-line')];
                    if(bounded.some(e=>visible(e)&&e.scrollWidth>e.clientWidth+2))issues.push('clipped content '+i);
                    let row=rows.find(row=>close(row.top,c.top));
                    if(!row){row={top:c.top,boxes:[],cards:[]};rows.push(row);}
                    row.boxes.push(boxes);row.cards.push(c);
                }
                for(const row of rows){
                    for(let i=1;i<row.boxes.length;i++){
                        const [a,b]=[row.boxes[0],row.boxes[i]];
                        if(!close(a[0].top,b[0].top)||!close(a[1].top,b[1].top)||!close(a[1].bottom,b[1].bottom)||
                            !close(a[2].top,b[2].top)||!close(a[3].bottom,b[3].bottom))issues.push('unaligned regions at row '+row.top);
                    }
                    const ordered=[...row.cards].sort((a,b)=>a.left-b.left);
                    for(let i=1;i<ordered.length;i++)if(ordered[i].left<ordered[i-1].right-2)issues.push('card overlap');
                }
                if(viewport<=640&&rows.some(r=>r.cards.length!==1))issues.push('mobile cards not single-column');
                if(viewport>640&&!rows.some(r=>r.cards.length>1))issues.push('desktop/tablet grid collapsed');
                const grid=items[0]?.parentElement;
                if(grid&&grid.scrollWidth>grid.clientWidth+2)issues.push('grid overflow');
                return issues;
            },width),{message:name+' / '+lang+' / '+width+'px'}).toEqual([]);
        });
    }
});

test('static fixture server exposes no source tree or write API',async({request})=>{
    expect((await request.get('/')).ok()).toBe(true);
    expect((await request.get('/docs/FINAL_RELEASE.md')).status()).toBe(404);
    expect((await request.get('/api/service')).status()).toBe(404);
    expect((await request.post('/api/review',{data:{text:'synthetic only'}})).status()).toBe(405);
});
