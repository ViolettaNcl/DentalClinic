import {test,expect} from '@playwright/test';
import {randomUUID,randomBytes} from 'node:crypto';

const origin='http://127.0.0.1:5192';
const patientPath='/pages/patient-dashboard.html';
const adminPath='/pages/admin-dashboard.html';
const suffix=randomUUID();
const password='Lab!aA9'+randomBytes(18).toString('hex');
const name='Synthetic Browser';
const phone='+70000000000';
const email='browser-'+suffix+'@example.test';
const adminPassword=process.env.DC_SQL_LAB_ADMIN_PASSWORD;
const comment='Synthetic browser fixture '+suffix;
const reviewText='Synthetic browser review "'+suffix+'" <fixture> & test.';
const localDate=(offset,hour)=>{
    const date=new Date();
    date.setUTCDate(date.getUTCDate()+offset);
    while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1);
    return date.toISOString().slice(0,10)+(hour===undefined?'':'T'+String(hour).padStart(2,'0')+':00');
};

async function isolatedContext(browser,lang='en',mobile=false){
    const context=await browser.newContext({baseURL:origin,serviceWorkers:'block',
        viewport:mobile?{width:390,height:844}:{width:1440,height:1000},
        isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1,reducedMotion:'reduce',timezoneId:'UTC'});
    await context.addInitScript(code=>{
        localStorage.setItem('site_lang',code);
        localStorage.setItem('dc_display_currency','RUB');
        localStorage.setItem('dc_privacy_preferences',JSON.stringify({version:'2026-12-10-v1',maps:false,at:Date.now()}));
    },lang);
    // No API responses are fabricated. Every HTTP request must stay on loopback.
    await context.route('**/*',route=>{
        const url=new URL(route.request().url());
        return url.origin===origin?route.continue():route.abort('blockedbyclient');
    });
    await context.routeWebSocket('**/*',ws=>{
        const url=new URL(ws.url());
        if(url.protocol==='ws:'&&url.host==='127.0.0.1:5192')ws.connectToServer();
        else ws.close();
    });
    return context;
}
async function responseFor(page,path,method,action,status=200){
    const pending=page.waitForResponse(r=>new URL(r.url()).pathname.toLowerCase()===path.toLowerCase()&&r.request().method()===method);
    await action();
    const response=await pending;
    // No request/response body or credential is logged by the assertion.
    expect(response.status(),method+' '+path).toBe(status);
    return response;
}
async function openLogin(page){
    const session=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/auth/session');
    await page.goto('/');
    await session;
    await page.locator('#header-buttons .btn-login').click();
    await expect(page.locator('#login-modal')).toBeVisible();
}
async function assertCookie(context,page,role){
    const cookies=await context.cookies(origin);
    const auth=cookies.find(c=>c.name==='dc_auth');
    expect(Boolean(auth),'session cookie exists').toBe(true);
    expect(auth.httpOnly).toBe(true);
    expect(auth.sameSite).toBe('Strict');
    expect(await page.evaluate(()=>document.cookie.includes('dc_auth='))).toBe(false);
    expect(await page.evaluate(()=>sessionStorage.getItem('authToken'))).toBeNull();
    expect(await page.evaluate(()=>sessionStorage.getItem('userRole'))).toBe(role);
}
async function logout(page,context,selector){
    await page.locator(selector).click();
    await expect(page.locator('.panel-confirm-modal')).toBeVisible();
    await responseFor(page,'/api/auth/logout','POST',()=>page.locator('.panel-confirm-modal [data-action="confirm"]').click());
    await expect(page).toHaveURL(/\/(?:index\.html)?(?:[?#].*)?$/);
    expect((await context.cookies(origin)).some(c=>c.name==='dc_auth')).toBe(false);
    expect((await context.request.get('/api/auth/session')).status()).toBe(401);
}
async function nav(page,section,mobile=false){
    if(mobile)await page.locator('.panel-mobile-nav-toggle').click();
    await page.locator('.panel-nav-link[data-section="'+section+'"]').click();
    await expect(page.locator('#section-'+section)).toBeVisible();
}

test('real patient and admin browser journey on SQL Server',async({browser})=>{
    const pc=await isolatedContext(browser,'en'),ac=await isolatedContext(browser,'ru');
    const page=await pc.newPage(),admin=await ac.newPage();
    try{
        await test.step('register through public form and restore cookie session',async()=>{
            await openLogin(page);
            await page.locator('#login-modal .link-to-signup').click();
            const signup=page.locator('#signup-modal');
            await expect(signup).toBeVisible();
            await signup.locator('input[type="text"]').fill(name);
            await signup.locator('input[type="email"]').fill(email);
            await signup.locator('[data-auth-password]').fill(password);
            await signup.locator('input[name="termsAccepted"]').check();
            await signup.locator('input[name="adultConfirmed"]').check();
            await responseFor(page,'/api/auth/register','POST',()=>signup.locator('button[type="submit"]').click());
            await expect(page).toHaveURL(new RegExp(patientPath+'$'));
            await expect(page.locator('#patient-name')).toHaveText(name);
            await assertCookie(pc,page,'patient');
            await page.evaluate(()=>sessionStorage.clear());
            await page.reload();
            await expect(page.locator('#patient-name')).toHaveText(name);
            await assertCookie(pc,page,'patient');
        });
        let appointmentId,reviewId;
        await test.step('profile save and real date-only booking',async()=>{
            await nav(page,'profile');
            await expect(page.locator('#profile-email')).toHaveValue(email);
            await page.locator('#profile-phone').fill(phone);
            await responseFor(page,'/api/auth/profile','PUT',()=>page.locator('#profile-form button[type="submit"]').click());
            await page.goto('/pages/contact.html');
            await expect(page.locator('#form-name')).toBeVisible();
            await page.locator('#form-name').fill(name);
            await page.locator('#form-phone').fill(phone);
            await page.locator('#form-date').fill(localDate(8));
            await page.locator('#form-comment').fill(comment);
            await page.locator('input[name="bookingNotice"]').check();
            await page.locator('input[name="bookingAdult"]').check();
            await responseFor(page,'/api/appointmentrequest','POST',()=>page.locator('.contact-form-block form button[type="submit"]').click());
            await expect(page).toHaveURL(origin+patientPath);
            // Navigation can discard the POST response body; find the committed
            // appointment by its unique synthetic comment instead.
            const session=await (await pc.request.get('/api/auth/session')).json();
            const records=await (await pc.request.get('/api/appointmentrequest/patient/'+session.id)).json();
            const created=records.filter(x=>x.comment===comment);
            expect(created).toHaveLength(1);
            appointmentId=created[0].id;
            expect(Number.isInteger(appointmentId)).toBe(true);
            await nav(page,'active');
            await expect(page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"] .status-pending')).toBeVisible();
        });
        await test.step('patient reschedules via modal',async()=>{
            const row=page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"]');
            await row.locator('[data-action="reschedule"]').click();
            await expect(page.locator('#reschedule-modal')).toBeVisible();
            await page.locator('#reschedule-datetime').fill(localDate(9,11));
            await responseFor(page,'/api/appointmentrequest/'+appointmentId+'/reschedule','PUT',()=>page.locator('#reschedule-form button[type="submit"]').click());
            await expect(page.locator('#reschedule-modal')).toBeHidden();
            await expect(row.locator('.status-pending')).toBeVisible();
        });
        await test.step('admin login, assign doctor, confirm appointment',async()=>{
            await openLogin(admin);
            const login=admin.locator('#login-modal');
            await login.locator('input[type="email"]').fill('lab-admin@example.test');
            await login.locator('[data-auth-password]').fill(adminPassword);
            await responseFor(admin,'/api/auth/admin/login','POST',()=>login.locator('button[type="submit"]').click());
            await expect(admin).toHaveURL(new RegExp(adminPath+'$'));
            await assertCookie(ac,admin,'admin');
            await nav(admin,'requests');
            const row=admin.locator('#admin-requests-registered-body tr[data-id="'+appointmentId+'"]');
            await expect(row).toContainText(comment);
            await row.locator('[data-action="edit"]').click();
            await expect(admin.locator('#edit-appointment-modal')).toBeVisible();
            await expect.poll(()=>admin.locator('#edit-doctor option').count()).toBeGreaterThan(1);
            await admin.locator('#edit-doctor').selectOption({index:1});
            await admin.locator('#edit-datetime').fill(localDate(10,11));
            await responseFor(admin,'/api/appointmentrequest/'+appointmentId,'PUT',()=>admin.locator('#edit-appointment-form button[type="submit"]').click());
            await expect(admin.locator('#edit-appointment-modal')).toBeHidden();
            await row.locator('[data-action="confirm"]').click();
            await expect(row).toHaveCount(0);
            await nav(admin,'schedule');
            await expect(admin.locator('#admin-schedule-registered-body tr[data-id="'+appointmentId+'"] .status-confirmed')).toBeVisible();
        });
        await test.step('patient sees confirmed slot and cannot self-cancel',async()=>{
            await page.reload();
            await nav(page,'active');
            const row=page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"]');
            await expect(row.locator('.status-confirmed')).toBeVisible();
            await expect(row.locator('[data-action="call-hint"]')).toBeVisible();
            await expect(row.locator('[data-action="cancel"],[data-action="reschedule"]')).toHaveCount(0);
            expect((await pc.request.put('/api/appointmentrequest/'+appointmentId+'/cancel')).status()).toBe(400);
            expect((await pc.request.get('/api/appointmentrequest/admin/all')).status()).toBe(403);
        });
        await test.step('patient review, safe markup and admin moderation',async()=>{
            await nav(page,'reviews');
            await page.locator('#section-reviews .btn-leave-review').click();
            await expect(page.locator('#review-modal')).toBeVisible();
            await page.locator('#review-rating-picker .star[data-value="5"]').click();
            await page.locator('#review-text').fill(reviewText);
            const response=await responseFor(page,'/api/review','POST',()=>page.locator('#review-form button[type="submit"]').click());
            reviewId=(await response.json()).id;
            const text=page.locator('[data-review-text-id="'+reviewId+'"]');
            await expect(text).toHaveText(reviewText);
            await expect(text).toHaveAttribute('data-original-text',reviewText);
            await expect(text.locator('fixture')).toHaveCount(0);
            await nav(admin,'reviews');
            const approve=admin.locator('#admin-reviews-pending-body .btn-approve-review[data-id="'+reviewId+'"]');
            await expect(approve).toBeVisible();
            admin.once('dialog',dialog=>dialog.accept());
            await responseFor(admin,'/api/review/admin/'+reviewId+'/moderate','PUT',()=>approve.click());
            await expect(approve).toHaveCount(0);
            await admin.locator('#section-reviews [data-tab="reviews-approved"]').click();
            await expect(admin.locator('#admin-reviews-approved-body')).toContainText(reviewText);
            const publicReviews=await (await pc.request.get('/api/review/approved')).json();
            expect(publicReviews.reviews.some(x=>x.id===reviewId)).toBe(false);
        });
        await test.step('persisted notification, profile, role guards and logout',async()=>{
            await page.evaluate(()=>sessionStorage.clear());
            await page.reload();
            await expect(page.locator('#patient-name')).toHaveText(name);
            const notifications=await (await pc.request.get('/api/notification')).json();
            const notice=notifications.find(n=>n.type==='review_approved'&&n.relatedId===reviewId);
            expect(Boolean(notice)).toBe(true);
            await page.locator('#notification-bell-btn').click();
            const item=page.locator('#notification-list .notification-item[data-id="'+notice.id+'"]');
            await expect(item).toBeVisible();
            await responseFor(page,'/api/notification/'+notice.id+'/read','PUT',()=>item.click());
            await expect(item).not.toHaveClass(/unread/);
            await nav(admin,'profile');
            await expect(admin.locator('#admin-profile-email')).toHaveValue('lab-admin@example.test');
            await logout(admin,ac,'#btn-logout');
            await admin.goto(adminPath);
            await expect(admin).toHaveURL(/\/index\.html$/);
            await logout(page,pc,'#btn-patient-logout');
            await page.goto(patientPath);
            await expect(page).toHaveURL(/\/index\.html$/);
        });
        await test.step('mobile Arabic patient login and responsive navigation',async()=>{
            const mc=await isolatedContext(browser,'ar',true);
            try{
                // Authenticate via the real server; this second scenario tests
                // session restoration and mobile cabinet, not mobile login UI.
                const login=await mc.request.post('/api/auth/login',{data:{email,password}});
                expect(login.status()).toBe(200);
                const mobile=await mc.newPage();
                await mobile.goto(patientPath);
                await expect(mobile.locator('#patient-name')).toHaveText(name);
                await expect(mobile.locator('html')).toHaveAttribute('dir','rtl');
                await expect(mobile.locator('#notification-bell-btn')).toBeVisible();
                await nav(mobile,'profile',true);
                await expect(mobile.locator('#profile-email')).toHaveValue(email);
                expect(await mobile.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
                await mobile.locator('.panel-mobile-nav-toggle').click();
                await logout(mobile,mc,'#btn-patient-logout');
            }finally{await mc.close();}
        });
    }finally{await pc.close();await ac.close();}
});
));
            // Chromium can discard a response body during immediate navigation.
            // Find the actual persisted booking through the authenticated read.
            const session=await (await pc.request.get('/api/auth/session')).json();
            const records=await (await pc.request.get('/api/appointmentrequest/patient/'+session.id)).json();
            const created=records.filter(x=>x.comment===comment);
            expect(created).toHaveLength(1);
            appointmentId=created[0].id;
            expect(Number.isInteger(appointmentId)).toBe(true);
            await nav(page,'active');
            await expect(page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"] .status-pending')).toBeVisible();
        });
        await test.step('patient reschedules via modal',async()=>{
            const row=page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"]');
            await row.locator('[data-action="reschedule"]').click();
            await expect(page.locator('#reschedule-modal')).toBeVisible();
            await page.locator('#reschedule-datetime').fill(localDate(9,11));
            await responseFor(page,'/api/appointmentrequest/'+appointmentId+'/reschedule','PUT',()=>page.locator('#reschedule-form button[type="submit"]').click());
            await expect(page.locator('#reschedule-modal')).toBeHidden();
            await expect(row.locator('.status-pending')).toBeVisible();
        });
        await test.step('admin login, assign doctor, confirm appointment',async()=>{
            await openLogin(admin);
            const login=admin.locator('#login-modal');
            await login.locator('input[type="email"]').fill('lab-admin@example.test');
            await login.locator('[data-auth-password]').fill(adminPassword);
            await responseFor(admin,'/api/auth/admin/login','POST',()=>login.locator('button[type="submit"]').click());
            await expect(admin).toHaveURL(new RegExp(adminPath+'$'));
            await assertCookie(ac,admin,'admin');
            await nav(admin,'requests');
            const row=admin.locator('#admin-requests-registered-body tr[data-id="'+appointmentId+'"]');
            await expect(row).toContainText(comment);
            await row.locator('[data-action="edit"]').click();
            await expect(admin.locator('#edit-appointment-modal')).toBeVisible();
            await expect.poll(()=>admin.locator('#edit-doctor option').count()).toBeGreaterThan(1);
            await admin.locator('#edit-doctor').selectOption({index:1});
            await admin.locator('#edit-datetime').fill(localDate(10,11));
            await responseFor(admin,'/api/appointmentrequest/'+appointmentId,'PUT',()=>admin.locator('#edit-appointment-form button[type="submit"]').click());
            await expect(admin.locator('#edit-appointment-modal')).toBeHidden();
            await row.locator('[data-action="confirm"]').click();
            await expect(row).toHaveCount(0);
            await nav(admin,'schedule');
            await expect(admin.locator('#admin-schedule-registered-body tr[data-id="'+appointmentId+'"] .status-confirmed')).toBeVisible();
        });
        await test.step('patient sees confirmed slot and cannot self-cancel',async()=>{
            await page.reload();
            await nav(page,'active');
            const row=page.locator('#active-appointments tr[data-appointment-row="'+appointmentId+'"]');
            await expect(row.locator('.status-confirmed')).toBeVisible();
            await expect(row.locator('[data-action="call-hint"]')).toBeVisible();
            await expect(row.locator('[data-action="cancel"],[data-action="reschedule"]')).toHaveCount(0);
            expect((await pc.request.put('/api/appointmentrequest/'+appointmentId+'/cancel')).status()).toBe(400);
            expect((await pc.request.get('/api/appointmentrequest/admin/all')).status()).toBe(403);
        });
        await test.step('patient review, safe markup and admin moderation',async()=>{
            await nav(page,'reviews');
            await page.locator('#section-reviews .btn-leave-review').click();
            await expect(page.locator('#review-modal')).toBeVisible();
            await page.locator('#review-rating-picker .star[data-value="5"]').click();
            await page.locator('#review-text').fill(reviewText);
            const response=await responseFor(page,'/api/review','POST',()=>page.locator('#review-form button[type="submit"]').click());
            reviewId=(await response.json()).id;
            const text=page.locator('[data-review-text-id="'+reviewId+'"]');
            await expect(text).toHaveText(reviewText);
            await expect(text).toHaveAttribute('data-original-text',reviewText);
            await expect(text.locator('fixture')).toHaveCount(0);
            await nav(admin,'reviews');
            const approve=admin.locator('#admin-reviews-pending-body .btn-approve-review[data-id="'+reviewId+'"]');
            await expect(approve).toBeVisible();
            admin.once('dialog',dialog=>dialog.accept());
            await responseFor(admin,'/api/review/admin/'+reviewId+'/moderate','PUT',()=>approve.click());
            await expect(approve).toHaveCount(0);
            await admin.locator('#section-reviews [data-tab="reviews-approved"]').click();
            await expect(admin.locator('#admin-reviews-approved-body')).toContainText(reviewText);
            const publicReviews=await (await pc.request.get('/api/review/approved')).json();
            expect(publicReviews.reviews.some(x=>x.id===reviewId)).toBe(false);
        });
        await test.step('persisted notification, profile, role guards and logout',async()=>{
            await page.reload();
            const notifications=await (await pc.request.get('/api/notification')).json();
            const notice=notifications.find(n=>n.type==='review_approved'&&n.relatedId===reviewId);
            expect(Boolean(notice)).toBe(true);
            await page.locator('#notification-bell-btn').click();
            const item=page.locator('#notification-list .notification-item[data-id="'+notice.id+'"]');
            await expect(item).toBeVisible();
            await responseFor(page,'/api/notification/'+notice.id+'/read','PUT',()=>item.click());
            await expect(item).not.toHaveClass(/unread/);
            await nav(admin,'profile');
            await expect(admin.locator('#admin-profile-email')).toHaveValue('lab-admin@example.test');
            await logout(admin,ac,'#btn-logout');
            await admin.goto(adminPath);
            await expect(admin).toHaveURL(/\/index\.html$/);
            await logout(page,pc,'#btn-patient-logout');
            await page.goto(patientPath);
            await expect(page).toHaveURL(/\/index\.html$/);
        });
        await test.step('mobile Arabic patient login and responsive navigation',async()=>{
            const mc=await isolatedContext(browser,'ar',true);
            try{
                // Authenticate via the real server; this second scenario tests
                // session restoration and mobile cabinet, not mobile login UI.
                const login=await mc.request.post('/api/auth/login',{data:{email,password}});
                expect(login.status()).toBe(200);
                const mobile=await mc.newPage();
                await mobile.goto(patientPath);
                await expect(mobile.locator('#patient-name')).toHaveText(name);
                await expect(mobile.locator('html')).toHaveAttribute('dir','rtl');
                await nav(mobile,'profile',true);
                await expect(mobile.locator('#profile-email')).toHaveValue(email);
                expect(await mobile.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
                await mobile.locator('.panel-mobile-nav-toggle').click();
                await logout(mobile,mc,'#btn-patient-logout');
            }finally{await mc.close();}
        });
    }finally{await pc.close();await ac.close();}
});


test('cookie-only contact form, keyboard cancellation and owner isolation',async({browser})=>{
    const context=await isolatedContext(browser,'en');
    const page=await context.newPage();
    const address='cancel-'+randomUUID()+'@example.test';
    const fixturePassword='Lab!aA9'+randomBytes(18).toString('hex');
    const registered=await context.request.post('/api/auth/register',{data:{
        firstName:'Synthetic cancellation',email:address,password:fixturePassword,
        termsAccepted:true,adultConfirmed:true,legalVersion:'2026-12-10-v1'
    }});
    expect(registered.status()).toBe(200);
    const account=await registered.json();
    try{
        expect((await context.request.put('/api/auth/profile',{data:{firstName:'Synthetic cancellation',phone}})).status()).toBe(200);
        // No sessionStorage injection. The browser has only the cookie returned
        // by the real registration endpoint.
        await page.goto('/pages/contact.html');
        await expect(page.locator('#use-profile-phone-btn')).toBeVisible();
        await page.locator('#use-profile-phone-btn').click();
        await expect(page.locator('#form-phone')).toHaveValue(phone);
        await page.locator('#form-name').fill('Synthetic cancellation');
        await page.locator('#form-date').fill(localDate(12));
        const note='Synthetic keyboard cancellation '+randomUUID();
        await page.locator('#form-comment').fill(note);
        await page.locator('input[name="bookingNotice"]').check();
        await page.locator('input[name="bookingAdult"]').check();
        await responseFor(page,'/api/appointmentrequest','POST',()=>page.locator('.contact-form-block form button[type="submit"]').click());
        await expect(page).toHaveURL(new RegExp(patientPath+'$'));
        const records=await (await context.request.get('/api/appointmentrequest/patient/'+account.id)).json();
        const matches=records.filter(x=>x.comment===note);
        expect(matches).toHaveLength(1);
        const id=matches[0].id;
        const row=page.locator('#active-appointments tr[data-appointment-row="'+id+'"]');
        const trigger=row.locator('[data-action="cancel"]');
        await expect(trigger).toBeVisible();
        await trigger.click();
        const modal=page.getByRole('dialog',{name:/cancel/i});
        await expect(modal).toBeVisible();
        await expect(modal.locator('[data-action="cancel"]')).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(modal.locator('[data-action="confirm"]')).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.locator('.panel-confirm-modal')).toHaveCount(0);
        await expect(trigger).toBeFocused();
        await expect(row.locator('.status-pending')).toBeVisible();
        await trigger.click();
        await responseFor(page,'/api/appointmentrequest/'+id+'/cancel','PUT',()=>page.locator('.panel-confirm-modal [data-action="confirm"]').click());
        await expect(page.locator('.panel-confirm-modal')).toHaveCount(0);
        await expect(row).toHaveCount(0);
        await nav(page,'history');
        await expect(page.locator('#history-appointments tr[data-appointment-row="'+id+'"] .status-cancelled')).toBeVisible();
        const updated=await (await context.request.get('/api/appointmentrequest/patient/'+account.id)).json();
        expect(updated.find(x=>x.id===id)?.status).toBe('cancelled');

        // Direct visit to the admin page cannot expose the privileged workspace.
        await page.goto(adminPath);
        await expect(page).toHaveURL(/\/index\.html$/);
        expect((await context.request.get('/api/appointmentrequest/admin/all')).status()).toBe(403);
    }finally{await context.close();}
});
