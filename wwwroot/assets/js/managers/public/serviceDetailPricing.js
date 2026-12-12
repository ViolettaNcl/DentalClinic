import { readPublicPrice } from './priceValue.js';
import { currencyQuote, convertRubleAmount } from '../../core/currencyPricing.js';
// Pure helpers for synchronizing service-detail price cards with the public DB catalogue.
// No DOM/browser dependencies: covered directly by Node tests.

const LOCALES = {
    ru: 'ru-RU',
    en: 'en-US',
    fr: 'fr-FR',
    el: 'el-GR',
    ar: 'ar',
};

const FROM_LABELS = {
    ru: 'от',
    en: 'from',
    fr: 'à partir de',
    el: 'από',
    ar: 'ابتداءً من',
};

function normalizeLocalServicePage(value) {
    const path = String(value || '').trim().split(/[?#]/, 1)[0];
    if (!path.startsWith('/pages/services/')) return '';
    if (path.includes('..') || path.includes('\\') || path.includes('//')) return '';
    return path;
}

export function buildDetailPriceSlots(services = [], pageUrl = '', maxSlots = Number.POSITIVE_INFINITY) {
    const page = normalizeLocalServicePage(pageUrl);
    const limit = Number.isFinite(Number(maxSlots)) ? Math.max(0, Math.trunc(Number(maxSlots))) : Number.POSITIVE_INFINITY;
    if (!page || limit === 0) return [];

    const slots = new Map();

    for (const service of Array.isArray(services) ? services : []) {
        if (!service || service.isActive === false) continue;
        if (normalizeLocalServicePage(service.pageUrl) !== page) continue;

        const priceFrom = readPublicPrice(service.priceFrom);
        if (priceFrom === null) continue;

        const sortOrder = Number(service.sortOrder);
        if (!Number.isInteger(sortOrder) || sortOrder < 1) continue;

        const slotIndex = sortOrder - 1;
        if (slotIndex >= limit || slots.has(slotIndex)) continue;

        slots.set(slotIndex, service);
    }

    return [...slots.entries()]
        .sort(([a], [b]) => a - b)
        .map(([slotIndex, service]) => ({ slotIndex, service }));
}

export function buildDetailPricePresentation(service = {}, lang = 'ru', quote = currencyQuote()) {
    const priceFrom = readPublicPrice(service.priceFrom);
    if (priceFrom === null) return null;

    const rawTo = service.priceTo;
    const hasTo = rawTo !== null && rawTo !== undefined && rawTo !== '';
    const priceTo = hasTo ? readPublicPrice(rawTo) : null;
    if (hasTo && priceTo === null) return null;
    if (priceTo !== null && (!Number.isFinite(priceTo) || priceTo < priceFrom)) return null;

    const normalizedLang = Object.hasOwn(LOCALES, lang) ? lang : 'ru';
    const formatter = new Intl.NumberFormat(LOCALES[normalizedLang], { maximumFractionDigits: 2 });
    const convertedFrom=convertRubleAmount(priceFrom,quote);
    const convertedTo=priceTo===null?null:convertRubleAmount(priceTo,quote);
    if(convertedFrom===null||(priceTo!==null&&convertedTo===null))return null;
    const lower = (quote.approximate ? '≈ ' : '') + formatter.format(convertedFrom);
    const kind = priceTo === null ? 'from' : priceTo > priceFrom ? 'range' : 'exact';
    const upper = kind === 'range' ? formatter.format(convertedTo) : null;
    return { kind, lower, upper, currency: quote.symbol, code: quote.code,
        fromLabel: FROM_LABELS[normalizedLang] };
}

// Retain the original plain-text contract for consumers and existing tests.
export function formatDetailServicePriceParts(service = {}, lang = 'ru', quote = currencyQuote()) {
    const view = buildDetailPricePresentation(service, lang, quote);
    if (!view) return null;
    const amount = view.kind === 'range' ? view.lower + '–' + view.upper :
        view.kind === 'from' ? view.fromLabel + ' ' + view.lower : view.lower;
    return { amount, currency: view.currency };
}

export function formatDetailServicePrice(service = {}, lang = 'ru', quote = currencyQuote()) {
    const parts = formatDetailServicePriceParts(service, lang, quote);
    return parts ? `${parts.amount} ${parts.currency}` : '';
}
