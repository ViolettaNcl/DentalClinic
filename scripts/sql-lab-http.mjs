// Actual local ASP.NET + disposable SQL HTTP acceptance; no production URL.
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import {writeFileSync} from 'node:fs';

const base='http://127.0.0.1:5192';
const marker=process.env.DC_SQL_LAB_TOKEN;
if(!/^[a-f0-9]{32}$/.test(marker||''))throw new Error('Disposable SQL Lab marker required');
const adminPassword=process.env.DC_SQL_LAB_ADMIN_PASSWORD;
if(!adminPassword)throw new Error('Disposable SQL Lab admin password required');
const steps=[];
const password='Lab!aA9'+randomBytes(18).toString('hex');
const suffix=randomUUID();
const accepted={termsAccepted:true,adultConfirmed:true,legalVersion:'2026-12-10-v1'};
async function request(path,{method='GET',body,cookie,status=200,label}={}){
    const headers={Accept:'application/json',Origin:base};
    if(body!==undefined)headers['Content-Type']='application/json';
    if(cookie)headers.Cookie=cookie;
    const response=await fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),
        redirect:'manual',signal:AbortSignal.timeout(20000)});
    const actual=response.status;
    if(Array.isArray(status))assert.ok(status.includes(actual),label+': unexpected HTTP '+actual);
    else assert.equal(actual,status,label+': unexpected HTTP status');
    let data=null;
    const content=await response.text();
    if(content&&response.headers.get('content-type')?.includes('json'))data=JSON.parse(content);
    steps.push({label,method,path:path.replace(/\/\d+(?=\/|$)/g,'/:id'),status:actual});
    // Cookie and response bodies are deliberately never written to the report.
    return {status:actual,data,cookie:response.headers.getSetCookie().find(s=>s.startsWith('dc_auth='))};
}
function sessionCookie(value){
    assert.ok(value&&/;\s*httponly/i.test(value)&&/;\s*samesite=strict/i.test(value),'Expected HttpOnly SameSite=Strict cookie');
    return value.split(';')[0];
}
function nextOpenDate(hour=10,minute=0,offset=4){
    const date=new Date();
    date.setUTCDate(date.getUTCDate()+offset);
    while(date.getUTCDay()===0)date.setUTCDate(date.getUTCDate()+1);
    const day=date.toISOString().slice(0,10);
    return day+'T'+String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0')+':00';
}
async function register(tag){
    const email='lab-'+tag+'-'+suffix+'@example.test';
    const result=await request('/api/auth/register',{method:'POST',body:{firstName:'Synthetic '+tag,email,password,...accepted},label:'register '+tag});
    assert.ok(Number.isInteger(result.data?.id));
    assert.equal(result.data.role,'patient');
    assert.equal(result.data.token,undefined);
    return {id:result.data.id,email,cookie:sessionCookie(result.cookie)};
}
async function main(){
    await request('/health',{label:'healthy local SQL'});
    await request('/api/auth/session',{status:401,label:'guest session denied'});
    await request('/api/auth/register',{method:'POST',body:{firstName:'Synthetic',email:'missing-'+suffix+'@example.test',password},status:400,label:'missing acknowledgment rejected'});
    const a=await register('a'),b=await register('b');
    await request('/api/auth/register',{method:'POST',body:{firstName:'Duplicate',email:a.email,password,...accepted},status:409,label:'duplicate email rejected'});
    const session=await request('/api/auth/session',{cookie:a.cookie,label:'patient session'});
    assert.equal(session.data.id,a.id);
    await request('/api/appointmentrequest/admin/all',{cookie:a.cookie,status:403,label:'patient cannot read admin appointments'});
    await request('/api/appointmentrequest/patient/'+b.id,{cookie:a.cookie,status:403,label:'foreign patient list denied'});
    const adminLogin=await request('/api/auth/admin/login',{method:'POST',body:{email:'lab-admin@example.test',password:adminPassword},label:'isolated admin login'});
    const adminCookie=sessionCookie(adminLogin.cookie);
    const adminSession=await request('/api/auth/session',{cookie:adminCookie,label:'admin session'});
    assert.equal(adminSession.data.role,'admin');
    await request('/api/auth/profile',{cookie:adminCookie,status:403,label:'admin cannot access patient profile'});
    await request('/api/auth/admin/profile',{cookie:adminCookie,label:'admin profile'});
    const doctors=await request('/api/doctor',{label:'seeded public doctors'});
    assert.ok(Array.isArray(doctors.data)&&doctors.data.length>0);
    const doctorId=doctors.data[0].id;
    assert.ok(Number.isInteger(doctorId));
    const date=nextOpenDate();
    // Two independent authenticated HTTP sessions, overlapping 60-minute slots.
    // Wait for both, then verify the durable winner using its own list.
    const book=(account,appointmentDate,label)=>request('/api/appointmentrequest',{method:'POST',cookie:account.cookie,
        body:{firstName:'Synthetic',phone:'+70000000000',doctorId,appointmentDate,...accepted},status:[200,409],label});
    const outcomes=await Promise.all([book(a,date,'concurrent booking A'),book(b,date.slice(0,11)+'10:30:00','concurrent booking B')]);
    assert.deepEqual(outcomes.map(x=>x.status).sort((a,b)=>a-b),[200,409]);
    const winnerIndex=outcomes.findIndex(x=>x.status===200),winner=[a,b][winnerIndex],loser=[b,a][winnerIndex];
    const id=outcomes[winnerIndex].data?.id;
    assert.ok(Number.isInteger(id));
    const mine=await request('/api/appointmentrequest/patient/'+winner.id,{cookie:winner.cookie,label:'winner reads committed booking'});
    const theirs=await request('/api/appointmentrequest/patient/'+loser.id,{cookie:loser.cookie,label:'loser has no duplicate booking'});
    assert.equal(mine.data.filter(x=>x.id===id).length,1);
    assert.equal(theirs.data.length,0);
    await request('/api/appointmentrequest/'+id+'/cancel',{method:'PUT',cookie:loser.cookie,status:403,label:'foreign cancellation denied'});
    await request('/api/appointmentrequest/'+id+'/reschedule',{method:'PUT',cookie:winner.cookie,body:{appointmentDate:nextOpenDate(12,0,6)},label:'owner reschedules pending booking'});
    // Confirm/cancel race: one transition wins. The losing request must see
    // current state and reject it instead of mutating stale status.
    const transition=await Promise.all([
        request('/api/appointmentrequest/'+id,{method:'PUT',cookie:adminCookie,body:{status:'confirmed'},status:[200,400],label:'admin confirms during cancellation race'}),
        request('/api/appointmentrequest/'+id+'/cancel',{method:'PUT',cookie:winner.cookie,status:[200,400],label:'owner cancels during confirmation race'})
    ]);
    assert.deepEqual(transition.map(x=>x.status).sort((a,b)=>a-b),[200,400]);
    const after=await request('/api/appointmentrequest/patient/'+winner.id,{cookie:winner.cookie,label:'transition winner persisted'});
    const status=after.data.find(x=>x.id===id)?.status;
    assert.equal(status,transition[0].status===200?'confirmed':'cancelled');
    if(status==='confirmed'){
        await request('/api/appointmentrequest/'+id+'/cancel',{method:'PUT',cookie:winner.cookie,status:400,label:'confirmed patient cancellation blocked'});
        await request('/api/appointmentrequest/'+id,{method:'PUT',cookie:adminCookie,body:{status:'cancelled'},label:'admin cancellation'});
    }
    const adminList=await request('/api/appointmentrequest/admin/all',{cookie:adminCookie,label:'admin reads durable appointment'});
    assert.equal(adminList.data.find(x=>x.id===id)?.status,'cancelled');
    const review=await request('/api/review',{method:'POST',cookie:winner.cookie,body:{rating:5,text:'Synthetic fixture review for moderation.'},label:'patient submits review'});
    const reviewId=review.data.id;
    assert.ok(Number.isInteger(reviewId));
    await request('/api/review/admin/'+reviewId+'/moderate',{method:'PUT',cookie:winner.cookie,body:{status:'approved'},status:403,label:'patient moderation denied'});
    const moderation=await request('/api/review/admin/'+reviewId+'/moderate',{method:'PUT',cookie:adminCookie,body:{status:'approved'},label:'admin moderates review'});
    assert.equal(moderation.data.idempotent,false);
    const replay=await request('/api/review/admin/'+reviewId+'/moderate',{method:'PUT',cookie:adminCookie,body:{status:'approved'},label:'moderation replay idempotent'});
    assert.equal(replay.data.idempotent,true);
    const notifications=await request('/api/notification',{cookie:winner.cookie,label:'patient reads durable moderation notification'});
    const matches=notifications.data.filter(x=>x.type==='review_approved'&&x.relatedId===reviewId);
    assert.equal(matches.length,1);
    await request('/api/notification/'+matches[0].id+'/read',{method:'PUT',cookie:loser.cookie,status:404,label:'foreign notification read denied'});
    await request('/api/notification/'+matches[0].id+'/read',{method:'PUT',cookie:winner.cookie,label:'owner marks notification read'});
    const publicReviews=await request('/api/review/approved',{label:'unverified review hidden from public'});
    assert.equal(publicReviews.data.reviews.some(x=>x.id===reviewId),false);
    await request('/api/auth/logout',{method:'POST',cookie:a.cookie,label:'logout'});
    await request('/api/auth/session',{status:401,label:'guest after clearing cookie'});
    const login=await request('/api/auth/login',{method:'POST',body:{email:a.email,password},label:'patient re-login'});
    const reloaded=await request('/api/auth/session',{cookie:sessionCookie(login.cookie),label:'new session after login'});
    assert.equal(reloaded.data.id,a.id);
    console.log('SQL-backed HTTP acceptance passed: '+steps.length+' requests');
}
try{
    await main();
    writeFileSync('sql-lab-http.json',JSON.stringify({scope:'Isolated ASP.NET Core and SQL Server synthetic HTTP acceptance',passed:true,steps},null,2)+'\n');
}catch(error){
    writeFileSync('sql-lab-http.json',JSON.stringify({scope:'Isolated SQL lab',passed:false,steps},null,2)+'\n');
    // Do not dump request bodies, secrets, cookies, or assertion objects.
    console.error('HTTP acceptance failed: '+error.message);
    process.exitCode=1;
}
