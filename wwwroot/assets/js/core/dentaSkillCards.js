// Presentation-only, bounded text from server-owned skills. No HTML, URLs,
// executable actions or personal records can be injected via card fields.
export function normalizeSkillCards(cards) {
    if (!Array.isArray(cards)) return [];
    return cards.slice(0, 5).flatMap(card => {
        if (typeof card?.title !== 'string' || typeof card?.detail !== 'string') return [];
        const title = card.title.trim().slice(0, 160);
        const detail = card.detail.trim().slice(0, 300);
        return title ? [{ title, detail }] : [];
    });
}

export function renderSkillCards(container, cards) {
    const safeCards = normalizeSkillCards(cards);
    if (!container || safeCards.length === 0) return;
    const doc = container.ownerDocument;
    const list = doc.createElement('ul');
    list.className = 'chat-skill-cards';
    // Complete facts also appear in the accessible reply, so avoid duplicate speech.
    list.setAttribute('aria-hidden', 'true');
    for (const card of safeCards) {
        const item = doc.createElement('li');
        const title = doc.createElement('strong');
        title.dir = 'auto';
        title.textContent = card.title;
        const detail = doc.createElement('span');
        detail.dir = 'auto';
        detail.textContent = card.detail;
        item.append(title, detail);
        list.append(item);
    }
    container.append(list);
}
