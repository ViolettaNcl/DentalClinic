import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('public below-fold images use native lazy loading and reserve geometry',()=>{
 for(const path of ["wwwroot/pages/about.html","wwwroot/pages/doctors.html","wwwroot/pages/services.html","wwwroot/pages/services/bridges.html","wwwroot/pages/services/cosmetic-treatments.html","wwwroot/pages/services/crowns.html","wwwroot/pages/services/extractions.html","wwwroot/pages/services/fillings.html","wwwroot/pages/services/implants.html","wwwroot/pages/services/prosthetics.html","wwwroot/pages/services/root-canal.html"]){
  const html=fs.readFileSync(path,'utf8');
  for(const [i,m] of [...html.matchAll(/<img\b[^>]*>/gi)].entries()){
   const eager=i===0&&/\/(about|doctors)\.html$/.test(path);
   assert.match(m[0],eager?/loading="eager"/:/loading="lazy"/,path);
   assert.match(m[0],/decoding="async"/,path);
   assert.ok(/dc-reserve-/.test(m[0])||(/\bwidth=/.test(m[0])&&/\bheight=/.test(m[0])),m[0]);
  }
 }
});
