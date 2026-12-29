import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.join(process.cwd(),'wwwroot');
const services = ["bridges","cosmetic-treatments","crowns","extractions","fillings","implants","prosthetics","root-canal"];
const read = p => fs.readFileSync(path.join(root,p),'utf8');
test('original clinic photos, doctor portraits and all 32 gallery photos exist with valid image signatures', () => {
    const pages = ['pages/about.html','pages/doctors.html',...services.map(s=>'pages/services/'+s+'.html')];
    let count=0;
    for(const page of pages) {
        const html=read(page);
        const images=page.includes('/services/') ? [...html.matchAll(/<div class="gallery-image">\s*<img\b[^>]*src="([^"]+)"/g)] : [...html.matchAll(/<img\b[^>]*src="(\/assets\/images\/Page_(?:about|doctors)\/[^"]+)"/g)];
        if(page.includes('/services/')) { assert.equal(images.length,4,page);count+=images.length; }
        else assert.equal(images.length,page.endsWith('about.html')?8:2,page);
        for(const [,url] of images) {
            const file=path.join(root,url.slice(1));const bytes=fs.readFileSync(file);
            assert.ok(bytes.length>1000,url);
            const valid=url.endsWith('.png')?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):
                url.endsWith('.webp')?bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP':
                bytes[0]===255&&bytes[1]===216;
            assert.ok(valid,url+' image signature');
        }
    }
    assert.equal(count,32);
});
test('photo and gallery CSS default to visible without JavaScript',()=>{
    assert.match(read('assets/css/components/motion.css'),/\.motion-img-reveal\s*\{\s*clip-path:\s*none/);
    for(const p of ['assets/css/global.css','assets/css/services/wow-effects.css'])assert.match(read(p),/\.service-detail-page \.gallery-item\s*\{\s*opacity:\s*1/);
    assert.doesNotMatch(read('assets/css/global.css'),/\[data-reveal\]\s*\{\s*opacity:\s*0/);
});
test('static doctor portrait fallback retains the original matched image',()=>{
    const js=read('assets/js/managers/public/publicDoctorCatalogManager.js');
    assert.match(js,/image\.dataset\.originalPhoto/);
    assert.match(js,/img\.src = original/);
});
