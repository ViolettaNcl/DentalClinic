import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { escapeHtmlAttribute } from '../../wwwroot/assets/js/services/htmlAttributeSafety.js';

const root = new URL('../../', import.meta.url);

async function source(path) {
    return readFile(new URL(path, root), 'utf8');
}

test('attribute escaping neutralizes quote breakout and event handlers', () => {
    const payload = '" autofocus onfocus="alert(1)&<tag>';
    const escaped = escapeHtmlAttribute(payload);

    assert.equal(
        escaped,
        '&quot; autofocus onfocus=&quot;alert(1)&amp;&lt;tag&gt;'
    );
    assert.doesNotMatch(escaped, /(^|[^&])"/);
    assert.doesNotMatch(escaped, /</);
});

test('public review renderer owns its attribute-safe escaping without bootstrap patches', async () => {
    const main = await source('wwwroot/assets/js/main.js');
    const reviews = await source('wwwroot/assets/js/managers/public/reviewsManager.js');
    assert.match(main, /import ['"]\/assets\/js\/managers\/public\/reviewsManager\.js['"]/);
    assert.doesNotMatch(main, /PublicReviewsManager\.prototype\._escape\s*=/);
    assert.match(reviews, /import\s+\{\s*escapeHtmlAttribute\s*\}\s+from/);
    assert.match(reviews, /_escape\(str\)\s*\{[^}]*return escapeHtmlAttribute\(str\)/);
    assert.match(reviews, /data-original-text="\$\{this\._escape\(r\.text\)\}"/);
    assert.match(reviews, /const reviewId = this\._escape\(r\.id\)/);
    assert.match(reviews, /data-review-id="\$\{reviewId\}"/);
    assert.match(reviews, /data-review-text-id="\$\{reviewId\}"/);
    assert.match(reviews, /btn\.closest\('\.review-card'\)\?\.querySelector\('\[data-review-text-id\]'\)/);
    assert.match(reviews, /textEl\.dataset\.reviewTextId !== id/);
});

test('patient review renderer is patched after server session bootstrap', async () => {
    const entry = await source('wwwroot/assets/js/managers/patient/patientDashboardEntry.js');
    const reviews = await source('wwwroot/assets/js/managers/public/myReviews.js');

    assert.match(reviews, /data-original-text="\$\{this\._escape\(r\.text\)\}"/);
    assert.match(entry, /import\s+\{\s*escapeHtmlAttribute\s*\}/);
    assert.match(entry, /const\s+\{\s*MyReviewsManager\s*\}\s*=\s*await\s+import\('\.\.\/public\/myReviews\.js'\)/);
    assert.match(entry, /MyReviewsManager\.prototype\._escape\s*=\s*escapeHtmlAttribute/);
    assert.ok(
        entry.indexOf("requireServerSession('patient')") <
        entry.indexOf("import('../public/myReviews.js')")
    );
});
