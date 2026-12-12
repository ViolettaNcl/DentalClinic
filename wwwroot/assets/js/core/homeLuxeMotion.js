// Home-only effects. Native details remain functional without JavaScript.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const details = [...document.querySelectorAll('#home-faq details')];
const animations = new WeakMap();
function setOpen(item, open) {
 const previous = animations.get(item);
 if (!previous && item.open === open) return;
 const start = item.getBoundingClientRect().height;
 previous?.animation.cancel();
 animations.delete(item);
 item.style.height = '';
 if (reduce.matches || typeof item.animate !== 'function') { item.open = open; return; }
 const summary = item.querySelector('summary');
 if (!open && item.contains(document.activeElement) && !summary.contains(document.activeElement)) summary.focus();
 item.open = true;
 const border = item.offsetHeight - item.clientHeight;
 const end = open ? item.offsetHeight : summary.offsetHeight + border;
 if (Math.abs(start-end)<1) { item.open = open; return; }
 const animation = item.animate([{height:start+'px'},{height:end+'px'}], {duration:420,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
 animations.set(item,{animation,open});
 animation.onfinish = () => {
  if (animations.get(item)?.animation !== animation) return;
  item.open = open;
  animations.delete(item);
  animation.cancel();
 };
}
for (const item of details) {
 item.querySelector('summary').addEventListener('click', event => {
  event.preventDefault();
  const open = !(animations.get(item)?.open ?? item.open);
  if(open) for(const other of details) if(other!==item) setOpen(other,false);
  setOpen(item,open);
 });
}
if (!reduce.matches && 'IntersectionObserver' in window) {
 const observer = new IntersectionObserver(entries => {
  for(const entry of entries) if(entry.isIntersecting){
   observer.unobserve(entry.target);
   entry.target.classList.add('ph-luxe-enter');
  }
 },{threshold:.12});
 for(const selector of ['.ph-feature-strip','.ph-heading','.ph-service-card','.ph-tech-copy','.ph-tech-badges','.ph-doctor-card','.ph-review-intro','.ph-review-content','.ph-faq-heading']){
  document.querySelectorAll(selector).forEach((node,i)=>{
   node.style.setProperty('--ph-enter-delay', Math.min(i,3)*65+'ms');
   observer.observe(node);
  });
 }
}
