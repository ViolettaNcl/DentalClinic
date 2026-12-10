import { apiFetch } from '../../services/apiClient.js';
import { getLang, t } from '../../core/i18n.js';
import {
    buildDetailPriceSlots,
    formatDetailServicePriceParts,
} from './serviceDetailPricing.js';

function isServiceDetailPage(pathname) {
    const path = String(pathname || '');
    return path.startsWith('/pages/services/') && path.endsWith('.html');
}

export function installServiceDetailPriceManager() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    if (!isServiceDetailPage(window.location.pathname)) return;

    let services = [];
    let loaded = false;
    let priceCards = [];

    const render = (lang = getLang()) => {
        if (!priceCards.length || !loaded) return;

        const slots = buildDetailPriceSlots(services, window.location.pathname, priceCards.length);
        const bySlot = new Map(slots.map(x => [x.slotIndex, x.service]));
        for (let slotIndex = 0; slotIndex < priceCards.length; slotIndex++) {
            const service = bySlot.get(slotIndex);
            const card = priceCards[slotIndex];
            const price = card?.querySelector('.card__price');
            if (!price) continue;

            const parts = service ? formatDetailServicePriceParts(service, lang) : null;

            let amount = price.querySelector('.amount');
            let currency = price.querySelector('.currency');

            if (!amount) {
                amount = document.createElement('span');
                amount.className = 'amount';
                price.prepend(amount);
            }
            if (!currency) {
                currency = document.createElement('span');
                currency.className = 'currency';
                price.appendChild(currency);
            }

            amount.textContent = parts ? parts.amount : t('compliance_price_missing','Цена не указана');
            currency.textContent = parts ? parts.currency : '';
            if (parts) { price.dataset.livePrice = 'true'; price.dataset.serviceId = String(service.id ?? ''); }
            else { delete price.dataset.livePrice; delete price.dataset.serviceId; }
        }
    };

    const load = async () => {
        priceCards = [...document.querySelectorAll('.service-detail-page .card--pricing')];
        if (!priceCards.length) return;

        try {
            const response = await apiFetch('/service');
            if (!Array.isArray(response)) return;
            services = response; loaded = true;
            render();
        } catch (error) {
            // Progressive enhancement: static prices remain visible when the API is unavailable.
            console.warn('Live service detail prices are unavailable:', error?.message || error);
        }
    };

    document.addEventListener('i18n:changed', event => render(event.detail?.lang || getLang()));

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', load, { once: true });
    } else {
        void load();
    }
}
