import test from 'node:test';
import assert from 'node:assert/strict';
import {connectSearchInput} from '../../portal/javascripts/search-input-bridge.mjs';

test('search paste and ordinary input notify the existing keyup pipeline once',()=>{
    const input=new EventTarget();
    let notifications=0;
    input.addEventListener('keyup',()=>notifications++);
    assert.equal(connectSearchInput(input),true);
    assert.equal(connectSearchInput(input),false);
    input.dispatchEvent(new Event('input'));
    assert.equal(notifications,1);
    input.dispatchEvent(new Event('keyup'));
    assert.equal(notifications,2);
});
test('search composition does not submit partial text, completion notifies once',()=>{
    const input=new EventTarget();
    let notifications=0;
    input.addEventListener('keyup',()=>notifications++);
    connectSearchInput(input);
    const partial=new Event('input');
    Object.defineProperty(partial,'isComposing',{value:true});
    input.dispatchEvent(partial);
    assert.equal(notifications,0);
    input.dispatchEvent(new Event('compositionend'));
    assert.equal(notifications,1);
    assert.equal(connectSearchInput(null),false);
});
