import { preferences, choosePreferences, VERSION } from './privacyPreferences.js';
import { getLang, onLanguageChange } from './i18n.js';
import { legalLocale } from './legalLocales.js';
const strings = {
 ru: ['Настройки конфиденциальности','Необходимое хранилище обеспечивает вход и настройки языка. Внешняя карта Яндекс загружается только с разрешения. При её открытии сервис может получить IP-адрес, а при построении маршрута — выбранный адрес или координаты.','Только необходимые','Разрешить карту','Настройки cookies','Правовая информация','Перейти к содержанию','Демонстрационный проект: не вводите реальные медицинские или персональные данные.','Я ознакомился(-ась) с политикой конфиденциальности и принимаю условия использования.','Мне 18 лет или больше.','Для записи ребёнка обращайтесь через законного представителя.','Для записи используйте только вымышленные данные. Не указывайте симптомы, диагнозы или документы.','Не вводите медицинские и персональные данные в AI-чат. Внешний AI и голосовые сервисы могут обрабатывать запросы.'],
 en: ['Privacy preferences','Essential storage supports sign-in and language settings. Yandex Maps loads only with permission. The provider may receive your IP address and, when routing, the chosen address or coordinates.','Essential only','Allow maps','Cookie settings','Legal information','Skip to content','Demonstration project: do not enter real personal or medical data.','I have read the privacy notice and accept the terms of use.','I am 18 or older.','A legal guardian must arrange appointments for children.','Use fictional booking details only. Do not enter symptoms, diagnoses or documents.','Do not enter personal or medical information in AI chat. External AI and speech services may process requests.'],
 fr: ['Préférences de confidentialité','Le stockage nécessaire permet la connexion et les réglages de langue. Yandex Maps se charge uniquement avec votre accord et peut recevoir votre IP, votre adresse de départ ou vos coordonnées.','Essentiels uniquement','Autoriser la carte','Paramètres des cookies','Informations légales','Aller au contenu','Projet de démonstration : ne saisissez pas de données personnelles ou médicales réelles.','J’ai lu la politique de confidentialité et j’accepte les conditions.','J’ai au moins 18 ans.','Un représentant légal doit prendre rendez-vous pour un enfant.','Utilisez uniquement des données fictives, sans symptômes ni documents.','Ne saisissez pas de données personnelles ou médicales dans le chat IA. Les services externes d’IA et de voix peuvent traiter les demandes.'],
 el: ['Ρυθμίσεις απορρήτου','Η απαραίτητη αποθήκευση υποστηρίζει τη σύνδεση και τη γλώσσα. Οι χάρτες Yandex φορτώνονται μόνο με άδεια και ενδέχεται να λαμβάνουν IP, διεύθυνση ή συντεταγμένες.','Μόνο απαραίτητα','Να επιτρέπεται ο χάρτης','Ρυθμίσεις cookies','Νομικές πληροφορίες','Μετάβαση στο περιεχόμενο','Έργο επίδειξης: μην εισάγετε πραγματικά προσωπικά ή ιατρικά δεδομένα.','Διάβασα την πολιτική απορρήτου και αποδέχομαι τους όρους.','Είμαι τουλάχιστον 18 ετών.','Ο νόμιμος κηδεμόνας πρέπει να κλείσει ραντεβού για παιδιά.','Χρησιμοποιήστε μόνο πλασματικά δεδομένα, χωρίς συμπτώματα ή έγγραφα.','Μην εισάγετε προσωπικά ή ιατρικά δεδομένα στη συνομιλία AI. Εξωτερικές υπηρεσίες AI και φωνής ενδέχεται να επεξεργαστούν αιτήματα.'],
 ar: ['إعدادات الخصوصية','التخزين الضروري يدعم تسجيل الدخول واللغة. لا تُحمّل خرائط ياندكس إلا بإذنك، وقد يتلقى المزود عنوان IP وعنوان الانطلاق أو الإحداثيات عند تحديد المسار.','الضرورية فقط','السماح بالخريطة','إعدادات ملفات الارتباط','المعلومات القانونية','انتقل إلى المحتوى','مشروع تجريبي: لا تدخل بيانات شخصية أو طبية حقيقية.','قرأت سياسة الخصوصية وأوافق على شروط الاستخدام.','عمري 18 سنة أو أكثر.','يجب أن يحجز الولي القانوني للأطفال.','استخدم بيانات وهمية فقط ولا تذكر الأعراض أو التشخيص أو الوثائق.','لا تدخل بيانات شخصية أو طبية في محادثة الذكاء الاصطناعي. قد تعالج خدمات الذكاء الاصطناعي والصوت الخارجية الطلبات.']
};
const labels = () => strings[getLang()] || strings.en;
const legal = '/pages/legal.html';
export function installPrivacyCenter() {
    if (document.getElementById('dc-privacy-banner')) return;
    if (!document.querySelector('link[href="/assets/css/components/privacy.css"]')) { const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/css/components/privacy.css'; document.head.append(css); }
    const main = document.querySelector('main');
    if (main) {
        main.id ||= 'main-content'; main.tabIndex = -1;
        const skip = document.createElement('a'); skip.className = 'dc-skip'; skip.href = '#' + main.id; skip.dataset.privacyText = '6'; document.body.prepend(skip);
    }
    const banner = document.createElement('section');
    banner.id = 'dc-privacy-banner'; banner.className = 'dc-privacy'; banner.hidden = !!preferences();
    banner.setAttribute('role','region'); banner.setAttribute('aria-labelledby','dc-privacy-heading');
    const shield = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 20 6v6c0 5-3 8-8 10-5-2-8-5-8-10V6z"/><path d="m8 12 3 3 5-6"/></svg>';
    const arrow = '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M4 10h11m-5-5 5 5-5 5"/></svg>';
    banner.innerHTML = '<div class="dc-privacy-head"><span class="dc-privacy-icon">'+shield+'</span><h2 id="dc-privacy-heading" data-privacy-text="0"></h2><button class="dc-privacy-close" type="button" data-legal-ui="close" aria-label="Close" hidden>×</button></div><p data-privacy-text="1"></p><div class="dc-cookie-summary"><div><span data-legal-ui="essential"></span><strong data-legal-ui="cookieAlways"></strong></div><div><span data-legal-ui="optional"></span><strong data-cookie-state></strong></div></div><div class="dc-privacy-actions"><button type="button" data-choice="essential" data-privacy-text="2"></button><button type="button" data-choice="maps" data-privacy-text="3"></button></div><a class="dc-cookie-details" href="'+legal+'#cookies" data-legal-ui="cookieDetails"></a>';
    document.body.append(banner);
    const footer = document.querySelector('footer');
    const container = footer || document.body;
    if (footer) {
        footer.classList.add('dc-footer-enhanced');
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(entries=>{
                document.documentElement.classList.toggle('dc-footer-in-view', entries.some(e=>e.isIntersecting));
            },{threshold:0});
            observer.observe(footer);
        }
    }
    const links = document.createElement('div'); links.className = 'dc-legal-links';
    // Three permanent entry points; all seven documents remain inside the legal center.
    const mail = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></svg>';
    links.innerHTML = '<div class="dc-footer-main dc-footer-reference"><div class="dc-footer-brand-block"><a class="dc-footer-brand" href="/"><img src="/assets/images/logo.jpg" alt="" width="44" height="44" decoding="async"><span class="dc-footer-wordmark"><strong>DentalClinic</strong></span></a><span class="dc-footer-brand-label" data-legal-ui="footerClinicLabel"></span></div><div class="dc-footer-trust">'+shield+'<span data-legal-ui="footerTrust"></span></div><a class="dc-footer-contact" href="'+legal+'#rights">'+mail+'<span data-legal-ui="footerDataContact"></span></a></div><div class="dc-footer-bottom"><p class="dc-footer-copyright">© 2026 DentalClinic. <span data-legal-ui="footerCopyright"></span></p><div class="dc-footer-actions" role="navigation" data-legal-ui-aria="policyLinks"><a class="dc-footer-link" href="'+legal+'"><span data-legal-ui="footerLegalShort"></span></a><a class="dc-footer-link" href="'+legal+'#privacy"><span data-legal-ui="footerPrivacyShort"></span></a><button class="dc-footer-settings" type="button"><span data-legal-ui="footerCookieShort"></span></button></div><p class="dc-footer-note"><span class="dc-footer-dot" aria-hidden="true"></span><span data-legal-ui="footerDemo"></span></p></div>';
    if (footer) {
        const old = footer.querySelector(':scope > .footer-container');
        if (old && old.children.length === 1 && old.firstElementChild.tagName === 'P') old.remove();
    }
    container.append(links);
    let trigger = null;
    const close = banner.querySelector('.dc-privacy-close');
    const hide = () => { banner.hidden = true; if (trigger?.isConnected && typeof trigger.focus==='function') trigger.focus(); else links.querySelector('button').focus(); };
    const open = e => { trigger = e?.currentTarget instanceof HTMLElement ? e.currentTarget : document.activeElement; banner.hidden = false; close.hidden = !preferences(); banner.querySelector('[data-choice]').focus(); };
    close.addEventListener('click', hide);
    banner.addEventListener('keydown', e => { if (e.key==='Escape' && preferences()) hide(); });
    links.querySelector('button').addEventListener('click', open);
    document.addEventListener('dc:privacy-open', open);
    banner.addEventListener('click', e => {
        const choice = e.target.closest('button[data-choice]'); if (!choice) return;
        choosePreferences(choice.dataset.choice === 'maps'); hide();
    });
    const refreshStates = () => {
        const d=legalLocale(getLang()), p=preferences();
        banner.querySelector('[data-cookie-state]').textContent=p===null?d.cookieUnselected:p.maps?d.selected:d.notSelected;
        // Consent state is shown in the settings window, not as a separate footer widget.
    };
    document.addEventListener('dc:privacy-change',refreshStates);
    // Map-specific opt-in is an explicit choice made inside the Contact page.
    document.addEventListener('dc:map-consent-complete',()=>{banner.hidden=true;});
    const refresh = () => {
        const text = labels();
        document.querySelectorAll('[data-privacy-text]').forEach(n => { n.textContent = text[Number(n.dataset.privacyText)] || ''; });
        const d=legalLocale(getLang());
        document.querySelectorAll('[data-legal-ui]').forEach(n=>{const key=n.dataset.legalUi;if(key==='close')n.setAttribute('aria-label',d[key]);else n.textContent=d[key];});
        document.querySelectorAll('[data-legal-ui-aria]').forEach(n=>n.setAttribute('aria-label',d[n.dataset.legalUiAria]));
        banner.dir = getLang() === 'ar' ? 'rtl' : 'ltr';
        links.dir = banner.dir;
        refreshStates();
    };
    refresh(); onLanguageChange(refresh);
    document.addEventListener('dc:privacy-refresh', refresh);
}
export { VERSION };
