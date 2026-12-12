import { apiFetch } from '../../services/apiClient.js';
import { getLang, onLanguageChange, t } from '../../core/i18n.js';
import { getCurrencyQuote } from '../../core/currencyStudio.js';
import { buildStartingPricesByPage, formatStartingPrice } from './servicePriceSummary.js';

const serviceLinks = {
    cosmetic: '/pages/services/cosmetic-treatments.html',
    fillings: '/pages/services/fillings.html',
    crowns: '/pages/services/crowns.html',
    implants: '/pages/services/implants.html',
    'root-canal': '/pages/services/root-canal.html',
    bridges: '/pages/services/bridges.html',
    extractions: '/pages/services/extractions.html',
    dentures: '/pages/services/prosthetics.html',
};

function renderLivePrices(cards, startingPrices, lang) {
    cards.forEach(card => {
        const pageUrl = serviceLinks[card.id];
        if (!pageUrl) return;

        const body = card.querySelector('.card__body');
        if (!body) return;

        const badge = body.querySelector('.card__live-price');
        const value = badge?.querySelector('.dc-service-price-value');
        if (!value) return;
        const amount = startingPrices[pageUrl];
        const price = amount === undefined ? '' : formatStartingPrice(amount, lang, getCurrencyQuote());
        if (price) {
            delete value.dataset.i18n;
            value.textContent = price;
            value.dir = 'auto';
            badge.classList.add('has-price');
        } else {
            value.dataset.i18n = 'page_btn_more';
            value.textContent = t('page_btn_more', 'Learn more');
            value.removeAttribute('dir');
            badge.classList.remove('has-price');
        }
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    const cards = Array.from(document.querySelectorAll('.card'));
    let startingPrices = {};

    // Native links work before the price API loads, including keyboard, new tabs and no-JS navigation.
    renderLivePrices(cards, startingPrices, getLang());

    onLanguageChange(lang => renderLivePrices(cards, startingPrices, lang));
    document.addEventListener('dc:currency-change',()=>renderLivePrices(cards,startingPrices,getLang()));

    try {
        const services = await apiFetch('/service');
        startingPrices = buildStartingPricesByPage(services);
        renderLivePrices(cards, startingPrices, getLang());
    } catch (error) {
        // Prices are progressive enhancement: the static service catalogue stays
        // fully usable if the API is temporarily unavailable.
        console.warn('Live service prices are unavailable:', error?.message || error);
    }
});
