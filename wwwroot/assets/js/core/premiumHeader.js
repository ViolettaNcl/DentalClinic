import { getPublicClinicProfile } from './publicClinicProfile.js';
// No static contact placeholders. The profile endpoint is the only contact source.
export function phoneHref(value) {
 const text=typeof value==='string'?value.trim():'';
 if(!/^\+?[\d\s().-]+$/.test(text))return null;
 const digits=text.replace(/[^\d+]/g,'');
 return /^\+?\d{7,15}$/.test(digits)?'tel:'+digits:null;
}

/** Directional hysteresis avoids flicker from small wheel/touch movements. */
export function nextHeaderScrollState(state, y, height, pinned=false) {
 y=Math.max(0,y);
 if(pinned||y<=24)return {hidden:false,anchor:y};
 if(state.hidden){
  const anchor=Math.max(state.anchor,y);
  return y<=anchor-12?{hidden:false,anchor:y}:{hidden:true,anchor};
 }
 const anchor=Math.min(state.anchor,y);
 return y>height+16&&y>=anchor+18?{hidden:true,anchor:y}:{hidden:false,anchor};
}
function installScrollVisibility(header){
 const root=document.documentElement;
 const position=()=>Math.min(Math.max(0,window.scrollY),Math.max(0,root.scrollHeight-window.innerHeight));
 let state={hidden:false,anchor:position()},frame=0;
 const show=()=>{
  state={hidden:false,anchor:position()};
  header.classList.remove('dc-scroll-hidden');
 };
 const update=()=>{
  frame=0;
  const pinned=header.classList.contains('dc-menu-open')||
   !!header.querySelector('.lang-switcher--open,.dropdown.active,:focus-visible')||
   root.classList.contains('dc-auth-open');
  state=nextHeaderScrollState(state,position(),header.offsetHeight,pinned);
  header.classList.toggle('dc-scroll-hidden',state.hidden);
 };
 window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(update);},{passive:true});
 // Keyboard focus reveals the header even when its links are off-screen.
 header.addEventListener('focusin',show);
 window.addEventListener('pageshow',show);
 window.addEventListener('resize',show,{passive:true});
}

export function installPremiumHeader(){
 const header=document.querySelector('.dc-premium-header');if(!header)return;
 document.body.classList.add('dc-premium-shell');
 installScrollVisibility(header);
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
