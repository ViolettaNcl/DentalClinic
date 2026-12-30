// Presentation-only, bounded text from server-owned skills. No HTML, URLs,
// or arbitrary actions can be injected via card fields.
export function normalizeSkillCards(cards) {
    if (!Array.isArray(cards)) return [];
    return cards.slice(0, 5).flatMap(card => {
        if (typeof card?.title !== 'string' || typeof card?.detail !== 'string') return [];
        const title = card.title.trim().slice(0, 160);
        const detail = card.detail.trim().slice(0, 300);
        let requestDate;
        if (typeof card.requestDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(card.requestDate)) {
            const date = new Date(card.requestDate + 'T00:00:00Z');
            if (!Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === card.requestDate) {
                requestDate = card.requestDate;
            }
        }
        return title ? [{ title, detail, ...(requestDate ? { requestDate } : {}) }] : [];
    });
}

export function renderSkillCards(container, cards, options = null) {
    const safeCards = normalizeSkillCards(cards);
    if (!container || safeCards.length === 0) return;
    const doc = container.ownerDocument;
    const list = doc.createElement('ul');
    list.className = 'chat-skill-cards';
    for (const card of safeCards) {
        const item = doc.createElement('li');
        const title = doc.createElement('strong');
        title.dir = 'auto';
        title.textContent = card.title;
        const detail = doc.createElement('span');
        detail.dir = 'auto';
        detail.textContent = card.detail;
        item.append(title, detail);
        if (card.requestDate && typeof options?.onRequestDate === 'function') {
            const button = doc.createElement('button');
            button.type = 'button';
            button.className = 'chat-suggestion-btn';
            button.textContent = options.label + ' · ' + card.requestDate;
            // Clicking only starts the existing booking dialog with a suggested
            // date. It does not reserve a slot or issue any network request.
            button.addEventListener('click', () => options.onRequestDate(card.requestDate));
            item.append(button);
        }
        list.append(item);
    }
    container.append(list);
}
