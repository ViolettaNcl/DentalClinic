// Fitted weekday intercepts + common linear weekly trend (ordinary least squares).
// Only synthetic observations; no clinical or operational claims.
export function fitBookingModel(history){
 if(!Array.isArray(history)||history.length<14||history.some(v=>!Number.isFinite(v)||v<0))throw new RangeError('Need at least 14 nonnegative observations');
 const groups=Array.from({length:7},()=>[]);
 history.forEach((v,i)=>groups[i%7].push([Math.floor(i/7),v]));
 const means=groups.map(g=>g.reduce(([x,y],[a,b])=>[x+a/g.length,y+b/g.length],[0,0]));
 let xy=0,xx=0;
 groups.forEach((g,k)=>g.forEach(([x,y])=>{xy+=(x-means[k][0])*(y-means[k][1]);xx+=(x-means[k][0])**2;}));
 const slope=xx?xy/xx:0;
 const intercepts=means.map(([x,y])=>y-slope*x);
 return {slope,intercepts};
}
export function predictBookings(model,start,horizon=7){
 if(!Number.isInteger(start)||start<0||!Number.isInteger(horizon)||horizon<1||horizon>90)throw new RangeError('Invalid horizon');
 return Array.from({length:horizon},(_,j)=>{const i=start+j;return Math.max(0,Math.round(model.intercepts[i%7]+model.slope*Math.floor(i/7)));});
}
export function validateBookings(history){
 if(history.length<21)throw new RangeError('Need training and holdout');
 const start=history.length-7,train=history.slice(0,start),truth=history.slice(start);
 const mae=p=>p.reduce((s,v,i)=>s+Math.abs(v-truth[i]),0)/truth.length;
 return {trainingDays:train.length,testDays:truth.length,mae:mae(predictBookings(fitBookingModel(train),start)),baseline:mae(train.slice(-7))};
}
