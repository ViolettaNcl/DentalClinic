import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSkillCards, renderSkillCards } from '../../wwwroot/assets/js/core/dentaSkillCards.js';

test('skill cards reject invalid rows and cap payload', () => {
    assert.deepEqual(normalizeSkillCards(null), []);
    assert.deepEqual(normalizeSkillCards([{ title: ' ', detail: 'x' }, { title: 9, detail: 'x' }]), []);
    const items = Array.from({length: 10}, () => ({ title: 'a'.repeat(200), detail: 'b'.repeat(400) }));
    const result = normalizeSkillCards(items);
    assert.equal(result.length, 5);
    assert.equal(result[0].title.length, 160);
    assert.equal(result[0].detail.length, 300);
});

test('cards render attacker-controlled strings as text and never wire actions', () => {
    const make = tag => ({
        tag, children: [], append(...children) { this.children.push(...children); },
        setAttribute(name, value) { this[name] = value; },
        set innerHTML(_) { throw Error('unsafe HTML'); }
    });
    const container = make('container');
    container.ownerDocument = { createElement: make };
    renderSkillCards(container, [{ title: '<img onerror=alert(1)>', detail: 'javascript:alert(1)', url: 'https://evil.example' }]);
    const list = container.children[0];
    assert.equal(list.tag, 'ul');
    assert.equal(list.children[0].children[0].textContent, '<img onerror=alert(1)>');
    assert.equal(list.children[0].children[1].textContent, 'javascript:alert(1)');
    assert.equal(list.children[0].children[0].href, undefined);
});

test('only valid ISO dates are offered for explicit booking navigation', () => {
    assert.equal(normalizeSkillCards([{title:'x', detail:'y', requestDate:'2027-02-31'}])[0].requestDate, undefined);
    const valid = normalizeSkillCards([{title:'x', detail:'y', requestDate:'2027-01-05'}]);
    assert.equal(valid[0].requestDate, '2027-01-05');
    const make = tag => ({
        tag, children: [], append(...children) { this.children.push(...children); },
        addEventListener(name, fn) { this[name] = fn; }
    });
    const container = make('container');
    container.ownerDocument = { createElement: make };
    let requested = null;
    renderSkillCards(container, valid, {label:'Request date', onRequestDate: date => { requested = date; }});
    assert.equal(requested, null);
    const button = container.children[0].children[0].children[2];
    button.click();
    assert.equal(requested, '2027-01-05');
});
