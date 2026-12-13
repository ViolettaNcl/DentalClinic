// Material 9.8.2 observes keyup, focus and worker readiness, not input.
 // Bridge paste, autofill and IME completion to its existing search pipeline.
const connected=new WeakSet();
export function connectSearchInput(input){
    if(!input||connected.has(input))return false;
    connected.add(input);
    const notify=()=>input.dispatchEvent(new Event('keyup',{bubbles:true}));
    input.addEventListener('input',event=>{if(!event.isComposing)notify();});
    input.addEventListener('compositionend',notify);
    return true;
}
if(typeof document!=='undefined'){
    connectSearchInput(document.querySelector('[data-md-component="search-query"]'));
}
