export const PRIVACY_SELF_SERVICE_LOCALES = {
  "ru": {
    "exportTitle": "Скачать копию данных аккаунта",
    "exportDescription": "Профиль, записи, отзывы, уведомления и запросы — до 500 записей каждой категории. Это не полный ответ на запрос о доступе: чат, гостевые записи, аватар, журналы и данные поставщиков не включены.",
    "exportPassword": "Текущий пароль",
    "exportButton": "Скачать JSON",
    "exportDone": "Копия подготовлена.",
    "exportFailed": "Не удалось подготовить копию. Проверьте пароль и вход в аккаунт.",
    "exportTruncated": "Некоторые категории ограничены. Для полной копии отправьте запрос на доступ.",
    "withdrawRequest": "Отозвать запрос",
    "withdrawDone": "Запрос отозван.",
    "withdrawError": "Не удалось отозвать запрос. Обновите список.",
    "exportWarning": "Файл содержит персональные данные. Храните его в безопасном месте."
  },
  "en": {
    "exportTitle": "Download account data",
    "exportDescription": "Profile, appointments, reviews, notifications and requests — up to 500 records per category. This is not a full access response: chat, guest records, avatar, logs and provider data are excluded.",
    "exportPassword": "Current password",
    "exportButton": "Download JSON",
    "exportDone": "Your copy is ready.",
    "exportFailed": "Could not prepare your copy. Check your password and sign-in.",
    "exportTruncated": "Some categories are truncated. Submit an access request for a full copy.",
    "withdrawRequest": "Withdraw request",
    "withdrawDone": "Request withdrawn.",
    "withdrawError": "Could not withdraw the request. Refresh the list.",
    "exportWarning": "The file contains personal data. Store it securely."
  },
  "fr": {
    "exportTitle": "Télécharger les données du compte",
    "exportDescription": "Profil, rendez-vous, avis, notifications et demandes — jusqu’à 500 éléments par catégorie. Ce n’est pas une réponse complète au droit d’accès : chat, données invité, avatar, journaux et données des prestataires sont exclus.",
    "exportPassword": "Mot de passe actuel",
    "exportButton": "Télécharger le JSON",
    "exportDone": "Votre copie est prête.",
    "exportFailed": "Impossible de préparer la copie. Vérifiez votre mot de passe et votre connexion.",
    "exportTruncated": "Certaines catégories sont limitées. Envoyez une demande d’accès pour une copie complète.",
    "withdrawRequest": "Retirer la demande",
    "withdrawDone": "Demande retirée.",
    "withdrawError": "Impossible de retirer la demande. Actualisez la liste.",
    "exportWarning": "Le fichier contient des données personnelles. Conservez-le en lieu sûr."
  },
  "el": {
    "exportTitle": "Λήψη δεδομένων λογαριασμού",
    "exportDescription": "Προφίλ, ραντεβού, αξιολογήσεις, ειδοποιήσεις και αιτήματα — έως 500 εγγραφές ανά κατηγορία. Δεν αποτελεί πλήρη απάντηση πρόσβασης: εξαιρούνται συνομιλίες, εγγραφές επισκεπτών, εικόνα προφίλ, αρχεία και δεδομένα παρόχων.",
    "exportPassword": "Τρέχων κωδικός",
    "exportButton": "Λήψη JSON",
    "exportDone": "Το αντίγραφο είναι έτοιμο.",
    "exportFailed": "Δεν ήταν δυνατή η δημιουργία αντιγράφου. Ελέγξτε τον κωδικό και τη σύνδεση.",
    "exportTruncated": "Ορισμένες κατηγορίες έχουν περιοριστεί. Υποβάλετε αίτημα πρόσβασης για πλήρες αντίγραφο.",
    "withdrawRequest": "Ανάκληση αιτήματος",
    "withdrawDone": "Το αίτημα ανακλήθηκε.",
    "withdrawError": "Αδυναμία ανάκλησης. Ανανεώστε τη λίστα.",
    "exportWarning": "Το αρχείο περιέχει προσωπικά δεδομένα. Αποθηκεύστε το με ασφάλεια."
  },
  "ar": {
    "exportTitle": "تنزيل بيانات الحساب",
    "exportDescription": "الملف الشخصي والمواعيد والتقييمات والإشعارات والطلبات، حتى 500 سجل لكل فئة. هذه ليست استجابة كاملة لحق الوصول: لا تشمل المحادثات وسجلات الضيوف والصورة الشخصية والسجلات التقنية وبيانات المزودين.",
    "exportPassword": "كلمة المرور الحالية",
    "exportButton": "تنزيل JSON",
    "exportDone": "نسختك جاهزة.",
    "exportFailed": "تعذر إعداد النسخة. تحقق من كلمة المرور وتسجيل الدخول.",
    "exportTruncated": "بعض الفئات محدودة. قدم طلب وصول للحصول على نسخة كاملة.",
    "withdrawRequest": "سحب الطلب",
    "withdrawDone": "تم سحب الطلب.",
    "withdrawError": "تعذر سحب الطلب. حدّث القائمة.",
    "exportWarning": "يحتوي الملف على بيانات شخصية. احفظه في مكان آمن."
  }
};
export const privacySelfServiceLocale = code => PRIVACY_SELF_SERVICE_LOCALES[code] || PRIVACY_SELF_SERVICE_LOCALES.ru;
