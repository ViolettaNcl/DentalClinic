// Explicit numeric values only. null, blank, booleans and objects are not free services.
export function readPublicPrice(raw) {
 if(typeof raw!=='number' && typeof raw!=='string') return null;
 if(typeof raw==='string' && !/^\d+(?:\.\d+)?$/.test(raw.trim()))return null;
 const n=Number(raw);
 return Number.isFinite(n)&&n>=0?n:null;
}
