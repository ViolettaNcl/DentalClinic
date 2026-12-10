import { getPublicClinicProfile } from './publicClinicProfile.js';
// No static contact placeholders. The profile endpoint is the only contact source.
export function phoneHref(value) {
 const text=typeof value==='string'?value.trim():'';
 if(!/^\+?[\d\s().-]+$/.test(text))return null;
 const digits=text.replace(/[^\d+]/g,'');
 return /^\+?\d{7,15}$/.test(digits)?'tel:'+digits:null;
}
export function installPremiumHeader(){
 const header=document.querySelector('.dc-premium-header');if(!header)return;
 document.body.classList.add('dc-premium-shell');
 const measure=()=>{const height=Math.ceil(header.getBoundingClientRect().height);document.documentElement.style.setProperty('--dc-header-height',height+'px');};
 measure();if(location.hash==='#appointment-form')requestAnimationFrame(()=>document.getElementById('appointment-form')?.scrollIntoView({block:'start',behavior:'instant'}));if('ResizeObserver'in window)new ResizeObserver(measure).observe(header);else window.addEventListener('resize',measure);
 getPublicClinicProfile().then(profile=>{
  for(const key of ['address','phone','hours']){
   const value=profile[key];if(!value)continue;
   for(const node of header.querySelectorAll('[data-profile="'+key+'"]')){
    node.textContent=value;const parent=node.closest('.dc-contact-item');parent.hidden=false;
    if(key==='phone'){const href=phoneHref(value);if(href)parent.href=href;}
   }
  }
  if(profile.address||profile.phone||profile.hours)header.querySelectorAll('.dc-profile-fallback').forEach(n=>n.hidden=true);
 }).catch(()=>{}).finally(measure);
}
