export const LOCAL_BROWSER_ORIGIN='http://127.0.0.1:8766';

// No network calls can reach Render or external services. Individual page routes
// may supply explicit synthetic responses for the endpoint under test.
export async function isolateBrowser(page,lang='en'){
    await page.addInitScript(code=>{
        localStorage.setItem('site_lang',code);
        localStorage.setItem('dc_display_currency','RUB');
        localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));
    },lang);
    const blocked=[];
    await page.context().route('**/*',async route=>{
        const request=route.request(),url=new URL(request.url());
        if(url.origin!==LOCAL_BROWSER_ORIGIN){
            blocked.push(url.origin+url.pathname);
            await route.abort('blockedbyclient');return;
        }
        if(!url.pathname.startsWith('/api/')){await route.continue();return;}
        if(request.method()!=='GET'){
            await route.fulfill({status:405,json:{message:'Only explicit synthetic write fixtures are allowed'}});return;
        }
        const path=url.pathname.toLowerCase();
        if(path==='/api/auth/session'){await route.fulfill({status:401,json:{message:'Synthetic guest session'}});return;}
        if(path==='/api/doctor'||path==='/api/service'){await route.fulfill({json:[]});return;}
        if(path==='/api/review/approved'){await route.fulfill({json:{average:0,count:0,reviews:[]}});return;}
        if(path==='/api/notification/unread-count'){await route.fulfill({status:401,json:{message:'Guest'}});return;}
        await route.fulfill({status:404,json:{message:'No fixture for this read endpoint'}});
    });
    return blocked;
}
