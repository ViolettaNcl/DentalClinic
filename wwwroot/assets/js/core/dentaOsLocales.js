// Explicit UI strings, no translation API calls. Order: ru, en, fr, el, ar.
const keys = {
 osTitle:['Denta AI OS','Denta AI OS','Denta AI OS','Denta AI OS','Denta AI OS'],
 osIntro:['Выберите маршрут или попросите Денту открыть модуль голосом. Все лабораторные данные демонстрационные.','Choose a route or ask Denta to open a module by voice. Lab data are demonstrations.','Choisissez un parcours ou demandez à Denta d’ouvrir un module à la voix. Données de démonstration.','Επιλέξτε διαδρομή ή ζητήστε από τη Denta να ανοίξει ενότητα φωνητικά. Ενδεικτικά δεδομένα.','اختر مساراً أو اطلب من دنتا فتح وحدة بالصوت. بيانات المختبر توضيحية.'],
 tour:['Экскурсия по модулям','Module tour','Visite des modules','Περιήγηση ενοτήτων','جولة الوحدات'],
 tourStart:['Начать обзор','Start tour','Commencer','Έναρξη','بدء الجولة'],
 tourHint:['Откройте любой модуль, закройте его и продолжите обзор.','Open any module, close it and continue exploring.','Ouvrez un module, fermez-le puis continuez.','Ανοίξτε και κλείστε μια ενότητα και συνεχίστε.','افتح وحدة ثم أغلقها وتابع الجولة.'],
 nextTour:['Следующий модуль','Next module','Module suivant','Επόμενη ενότητα','الوحدة التالية'],
 tourComplete:['Обзор завершён','Tour complete','Visite terminée','Η περιήγηση ολοκληρώθηκε','اكتملت الجولة'],
 tooth26:['Зуб 26 · пульпа','Tooth 26 · pulp','Dent 26 · pulpe','Δόντι 26 · πολφός','السن 26 · اللب'],
 labCompare:['Сравнить алгоритмы','Compare models','Comparer les modèles','Σύγκριση μοντέλων','مقارنة النماذج'],
 twinSim:['Симулятор рабочего дня','Clinic day simulator','Simulateur de journée','Προσομοιωτής ημέρας','محاكي يوم العيادة'],
 twinSimNote:['Модель очереди FIFO, 09:00–19:00. Синтетические визиты, не реальные пациенты и не прогноз клиники.','FIFO queue model, 09:00–19:00. Synthetic visits, not real patients or a clinic forecast.','File FIFO, 09 h–19 h. Visites synthétiques, aucune donnée réelle.','Μοντέλο ουράς FIFO, 09:00–19:00. Συνθετικές επισκέψεις, όχι πραγματική πρόβλεψη.','نموذج طابور FIFO، 09:00–19:00. زيارات اصطناعية وليست توقعاً للعيادة.'],
 arrivals:['Визиты за день','Daily arrivals','Arrivées par jour','Αφίξεις ημέρας','الزيارات اليومية'],
 chairs:['Кабинеты','Treatment rooms','Salles de soins','Αίθουσες','غرف العلاج'],
 duration:['Длительность, мин','Duration, min','Durée, min','Διάρκεια, λεπτά','المدة، دقيقة'],
 time:['Время модели','Simulation time','Heure simulée','Χρόνος προσομοίωσης','وقت المحاكاة'],
 arrived:['Пришло','Arrived','Arrivés','Αφίξεις','وصلوا'],
 waiting:['В очереди','Waiting','En attente','Σε αναμονή','في الانتظار'],
 completed:['Завершено','Completed','Terminés','Ολοκληρώθηκαν','اكتمل'],
 inProgress:['В работе','In progress','En cours','Σε εξέλιξη','قيد العمل'],
 occupancy:['Загрузка кабинетов','Room utilization','Occupation des salles','Χρήση αιθουσών','إشغال الغرف'],
 avgWait:['Среднее ожидание, мин','Mean wait, min','Attente moyenne, min','Μέση αναμονή, λεπτά','متوسط الانتظار، دقيقة'],
 peak:['Пиковая очередь','Peak queue','File maximale','Μέγιστη ουρά','أقصى طابور'],
 endBacklog:['Не начаты к закрытию','Not started by close','Non commencées à la fermeture','Δεν άρχισαν έως το κλείσιμο','لم تبدأ عند الإغلاق'],
 busy:['Занят','Busy','Occupée','Κατειλημμένη','مشغولة'],
 free:['Свободен','Free','Libre','Ελεύθερη','متاحة'],
 print:['Печать / PDF','Print / PDF','Imprimer / PDF','Εκτύπωση / PDF','طباعة / PDF'],
 allVisits:['Все визиты','All visits','Toutes les visites','Όλες οι επισκέψεις','كل الزيارات'],
 selectedTooth:['Только выбранный зуб','Selected tooth only','Dent sélectionnée','Μόνο επιλεγμένο δόντι','السن المختار فقط'],
 emptyEvents:['Нет записей для выбранного фильтра.','No visits match this filter.','Aucune visite correspondante.','Δεν υπάρχουν αντίστοιχες επισκέψεις.','لا توجد زيارات مطابقة.'],
 demoReminder:['Пример напоминания · вымышленная запись','Sample reminder · fictional appointment','Exemple de rappel · rendez-vous fictif','Ενδεικτική υπενθύμιση · πλασματικό ραντεβού','تذكير تجريبي · موعد خيالي'],
 realHistory:['Моя хронология посещений','My visit timeline','Mon historique des visites','Το ιστορικό επισκέψεών μου','سجل زياراتي'],
 historyNote:['Только ваши записи, полученные после авторизации. Не медицинская карта; комментарии не включены в PDF.','Only your signed-in appointments. Not a medical record; PDF excludes comments.','Vos rendez-vous après connexion. Pas un dossier médical ; PDF sans commentaires.','Μόνο τα δικά σας ραντεβού μετά τη σύνδεση. Όχι ιατρικός φάκελος· χωρίς σχόλια στο PDF.','مواعيدك بعد تسجيل الدخول فقط. ليست سجلاً طبياً؛ لا تتضمن التعليقات في PDF.'],
 nextVisit:['Ближайшая запись','Upcoming appointment','Prochain rendez-vous','Επόμενο ραντεβού','الموعد القادم'],
 historyUnavailable:['История недоступна. Повторите загрузку.','History unavailable. Retry loading.','Historique indisponible. Réessayez.','Το ιστορικό δεν είναι διαθέσιμο. Δοκιμάστε ξανά.','السجل غير متاح. أعد المحاولة.'],
 threshold:['Порог яркости','Intensity threshold','Seuil d’intensité','Όριο έντασης','عتبة الشدة'],
 baseline:['Пороговый алгоритм','Threshold baseline','Seuil classique','Μέθοδος ορίου','خوارزمية العتبة'],
 sameSample:['Сравнение на одном синтетическом образце. MLP использует обученные веса; пороговый метод — яркость пикселей.','Same synthetic sample. MLP uses trained weights; baseline uses pixel intensity.','Même échantillon synthétique. Le MLP utilise des poids appris ; le seuil utilise l’intensité.','Ίδιο συνθετικό δείγμα. Το MLP χρησιμοποιεί εκπαιδευμένα βάρη, το όριο την ένταση.','العينة الاصطناعية نفسها. يستخدم MLP أوزاناً مدربة، وتستخدم العتبة شدة البكسل.'],
 explain:['IoU — пересечение / объединение масок; Dice — удвоенное пересечение / сумму размеров. Precision показывает долю верных положительных пикселей, Recall — долю найденных пикселей эталона. Это не медицинские показатели.','IoU is mask intersection over union; Dice is twice the intersection over total mask size. Precision measures correct positive pixels; recall measures recovered reference pixels. Not clinical metrics.','IoU : intersection sur union ; Dice : double intersection sur la taille totale. Précision et rappel mesurent les pixels, pas la performance clinique.','IoU: τομή προς ένωση· Dice: διπλή τομή προς συνολικό μέγεθος. Precision και Recall αφορούν εικονοστοιχεία, όχι κλινικές μετρήσεις.','IoU هو تقاطع القناع على اتحاده، وDice ضعف التقاطع على مجموع الحجم. الدقة والاسترجاع يقيسان البكسلات وليسا مؤشرات سريرية.'],
 trainingLoss:['История обучения (loss)','Training loss history','Historique de perte','Ιστορικό απώλειας','سجل خسارة التدريب']
};
const languages=['ru','en','fr','el','ar'];
export function osText(lang,key){
 const i=languages.indexOf(lang);
 return keys[key]?.[i<0?1:i]??key;
}
export function localizeOs(root,lang){
 root.querySelectorAll('[data-denta-os-text]').forEach(e=>{e.textContent=osText(lang,e.dataset.dentaOsText);});
}
