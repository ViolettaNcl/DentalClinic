import { apiFetch } from '../../services/apiClient.js';
import { getLang, t } from '../../core/i18n.js';
import { getCurrencyQuote } from '../../core/currencyStudio.js';
import {
    buildDetailPriceSlots,
    buildDetailPricePresentation,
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
    const staticPrices = new Map();

    const render = (lang = getLang()) => {
        if (!priceCards.length) return;
        const quote=getCurrencyQuote();

        const slots = buildDetailPriceSlots(services, window.location.pathname, priceCards.length);
        const bySlot = new Map(slots.map(x => [x.slotIndex, x.service]));
        for (let slotIndex = 0; slotIndex < priceCards.length; slotIndex++) {
            const service = loaded ? bySlot.get(slotIndex) : staticPrices.get(slotIndex);
            const card = priceCards[slotIndex];
            const price = card?.querySelector('.card__price');
            if (!price) continue;

            const parts = service ? buildDetailPricePresentation(service, lang, quote) : null;
            const label = price.querySelector('.dc-price-kind');
            const amount = price.querySelector('.amount');
            const currency = price.querySelector('.currency');
            const code = price.querySelector('.dc-price-code');
            if (!label || !amount || !currency || !code) continue;

            const missing = t('compliance_price_missing', 'Price not specified');
            const key = !parts ? 'compliance_price_missing' :
                parts.kind === 'range' ? 'detail_price_range' :
                parts.kind === 'from' ? 'detail_price_from' : 'detail_price_exact';
            const fallback = !parts ? missing : parts.kind === 'range' ? 'Price range' :
                parts.kind === 'from' ? 'Starting from' : 'Reference price';
            label.dataset.i18n = key;
            label.textContent = t(key, fallback);
            price.dataset.priceKind = parts?.kind || 'missing';
            const signature = JSON.stringify([parts, lang, label.textContent]);
            if (price.dataset.priceSignature !== signature) {
                const number = value => {
                    const el = document.createElement('span');
                    el.className = 'dc-price-number';
                    el.textContent = value;
                    // Count every visible character, including grouping and decimals.
                    el.style.setProperty('--dc-price-chars', String(Math.max(4, Array.from(value).length)));
                    return el;
                };
                if (parts) {
                    const nodes = [number(parts.lower)];
                    if (parts.upper !== null) {
                        const dash = document.createElement('span');
                        dash.className = 'dc-price-range-separator';
                        dash.textContent = '–';
                        nodes.push(dash, number(parts.upper));
                    }
                    amount.replaceChildren(...nodes);
                } else amount.replaceChildren();
                currency.textContent = parts?.currency || '';
                code.textContent = parts && parts.currency !== parts.code ? parts.code : '';
                const previous = price.dataset.priceSignature;
                price.dataset.priceSignature = signature;
                if (previous && typeof amount.animate === 'function' && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    amount.getAnimations?.().forEach(animation => animation.cancel());
                    amount.animate([{opacity:.55},{opacity:1}], {duration:280,easing:'ease-out'});
                }
            }
            if (parts && loaded) { price.dataset.livePrice = 'true'; price.dataset.serviceId = String(service.id ?? ''); }
            else { delete price.dataset.livePrice; delete price.dataset.serviceId; }
        }
    };

    const load = async () => {
        priceCards = [...document.querySelectorAll('.service-detail-page .card--pricing')];
        if (!priceCards.length) return;
        priceCards.forEach((card,index)=>{
            const price=card.querySelector('.card__price');
            const text=price?.querySelector('.amount')?.textContent?.trim().replace(/[\s\u00a0\u202f]/g,'');
            if(/^\d+(?:\.\d+)?$/.test(text||'')&&price?.querySelector('.currency')?.textContent.trim()==='₽'){
                staticPrices.set(index,{priceFrom:Number(text),priceTo:Number(text)});
            }
        });
        render();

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

    document.addEventListener('dc:currency-change',()=>render());
    document.addEventListener('i18n:changed', event => render(event.detail?.lang || getLang()));

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', load, { once: true });
    } else {
        void load();
    }
}
