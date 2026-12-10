import { preferences, choosePreferences, VERSION } from './privacyPreferences.js';
import { getLang, onLanguageChange } from './i18n.js';
const strings = {
 ru: ['Настройки конфиденциальности','Необходимое хранилище обеспечивает вход и настройки языка. Внешняя карта Яндекс загружается только с разрешения. При её открытии сервис может получить IP-адрес, а при построении маршрута — выбранный адрес или координаты.','Только необходимые','Разрешить карту','Настройки cookies','Правовая информация','Перейти к содержанию','Демонстрационный проект: не вводите реальные медицинские или персональные данные.','Я ознакомился(-ась) с политикой конфиденциальности и принимаю условия использования.','Мне 18 лет или больше.','Для записи ребёнка обращайтесь через законного представителя.','Для записи используйте только вымышленные данные. Не указывайте симптомы, диагнозы или документы.','Не вводите медицинские и персональные данные в AI-чат. Внешний AI и голосовые сервисы могут обрабатывать запросы.'],
 en: ['Privacy preferences','Essential storage supports sign-in and language settings. Yandex Maps loads only with permission. The provider may receive your IP address and, when routing, the chosen address or coordinates.','Essential only','Allow maps','Cookie settings','Legal information','Skip to content','Demonstration project: do not enter real personal or medical data.','I have read the privacy notice and accept the terms of use.','I am 18 or older.','A legal guardian must arrange appointments for children.','Use fictional booking details only. Do not enter symptoms, diagnoses or documents.','Do not enter personal or medical information in AI chat. External AI and speech services may process requests.'],
 fr: ['Préférences de confidentialité','Le stockage nécessaire permet la connexion et les réglages de langue. Yandex Maps se charge uniquement avec votre accord et peut recevoir votre IP, votre adresse de départ ou vos coordonnées.','Essentiels uniquement','Autoriser la carte','Paramètres des cookies','Informations légales','Aller au contenu','Projet de démonstration : ne saisissez pas de données réelles.','J’ai lu la politique de confidentialité et j’accepte les conditions.','J’ai au moins 18 ans.','Un représentant légal doit prendre rendez-vous pour un enfant.','Utilisez uniquement des données fictives, sans symptômes ni documents.','Ne saisissez pas de données personnelles ou médicales dans le chat IA. Des services externes peuvent traiter les demandes.'],
 el: ['Ρυθμίσεις απορρήτου','Η απαραίτητη αποθήκευση υποστηρίζει τη σύνδεση και τη γλώσσα. Οι χάρτες Yandex φορτώνονται μόνο με άδεια και ενδέχεται να λαμβάνουν IP, διεύθυνση ή συντεταγμένες.','Μόνο απαραίτητα','Να επιτρέπεται ο χάρτης','Ρυθμίσεις cookies','Νομικές πληροφορίες','Μετάβαση στο περιεχόμενο','Δοκιμαστικό έργο: μην εισάγετε πραγματικά δεδομένα.','Διάβασα την πολιτική απορρήτου και αποδέχομαι τους όρους.','Είμαι τουλάχιστον 18 ετών.','Ο νόμιμος κηδεμόνας πρέπει να κλείσει ραντεβού για παιδιά.','Χρησιμοποιήστε μόνο πλασματικά δεδομένα, χωρίς συμπτώματα ή έγγραφα.','Μην εισάγετε προσωπικά ή ιατρικά δεδομένα στη συνομιλία AI. Εξωτερικές υπηρεσίες ενδέχεται να επεξεργαστούν αιτήματα.'],
 ar: ['إعدادات الخصوصية','التخزين الضروري يدعم تسجيل الدخول واللغة. لا تُحمّل خرائط ياندكس إلا بإذنك، وقد يتلقى المزود عنوان IP وعنوان الانطلاق أو الإحداثيات عند تحديد المسار.','الضرورية فقط','السماح بالخريطة','إعدادات ملفات الارتباط','المعلومات القانونية','انتقل إلى المحتوى','مشروع تجريبي: لا تدخل بيانات شخصية أو طبية حقيقية.','قرأت سياسة الخصوصية وأوافق على شروط الاستخدام.','عمري 18 سنة أو أكثر.','يجب أن يحجز الولي القانوني للأطفال.','استخدم بيانات وهمية فقط ولا تذكر الأعراض أو التشخيص أو الوثائق.','لا تدخل بيانات شخصية أو طبية في محادثة الذكاء الاصطناعي. قد تعالج الخدمات الخارجية الطلبات.']
};
const labels = () => strings[getLang()] || strings.en;
const legal = '/pages/legal.html';
export function installPrivacyCenter() {
    if (document.getElementById('dc-privacy-banner')) return;
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/assets/css/components/privacy.css'; document.head.append(css);
    const main = document.querySelector('main');
    if (main) {
        main.id ||= 'main-content'; main.tabIndex = -1;
        const skip = document.createElement('a'); skip.className = 'dc-skip'; skip.href = '#' + main.id; skip.dataset.privacyText = '6'; document.body.prepend(skip);
    }
    const banner = document.createElement('section');
    banner.id = 'dc-privacy-banner'; banner.className = 'dc-privacy'; banner.hidden = !!preferences();
    banner.setAttribute('role','region'); banner.setAttribute('aria-labelledby','dc-privacy-heading');
    banner.innerHTML = '<h2 id="dc-privacy-heading" data-privacy-text="0"></h2><p data-privacy-text="1"></p><a href="'+legal+'#cookies" data-privacy-text="5"></a><div class="dc-privacy-actions"><button type="button" data-choice="essential" data-privacy-text="2"></button><button type="button" data-choice="maps" data-privacy-text="3"></button></div>';
    document.body.append(banner);
    const container = document.querySelector('footer') || document.body;
    const links = document.createElement('div'); links.className = 'dc-legal-links';
    links.innerHTML = '<a href="'+legal+'" data-privacy-text="5"></a><button type="button" data-privacy-text="4"></button><p data-privacy-text="7"></p>';
    container.append(links);
    let trigger = null;
    const open = e => { trigger = e?.currentTarget || document.activeElement; banner.hidden = false; banner.querySelector('button').focus(); };
    links.querySelector('button').addEventListener('click', open);
    document.addEventListener('dc:privacy-open', open);
    banner.addEventListener('click', e => {
        const choice = e.target.closest('button[data-choice]'); if (!choice) return;
        choosePreferences(choice.dataset.choice === 'maps'); banner.hidden = true; if (trigger?.isConnected) trigger.focus(); else links.querySelector('button').focus();
    });
    const refresh = () => {
        const text = labels();
        document.querySelectorAll('[data-privacy-text]').forEach(n => { n.textContent = text[Number(n.dataset.privacyText)] || ''; });
        banner.dir = getLang() === 'ar' ? 'rtl' : 'ltr';
    };
    refresh(); onLanguageChange(refresh);
    document.addEventListener('dc:privacy-refresh', refresh);
}
export { VERSION };
