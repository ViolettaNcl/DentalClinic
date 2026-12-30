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
