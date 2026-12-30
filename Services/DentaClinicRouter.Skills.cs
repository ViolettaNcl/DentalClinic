using System.Globalization;
using System.Text.RegularExpressions;
using DentalClinic.Models;
using Microsoft.EntityFrameworkCore;

namespace DentalClinic.Services;

public sealed partial class DentaClinicRouter
{
    // This is an allow-listed, read-only dispatcher. No model output is ever executed.
    private static readonly string[] AvailabilityPhrases =
    {
        "свободное время", "свободные даты", "свободные слоты", "свободный слот", "свободные окна", "свободные часы", "свободные врачи", "свободный врач", "ближайшее время", "когда можно прийти",
        "available appointment", "available slot", "free slot", "availability", "next available",
        "créneau disponible", "créneaux disponibles", "disponibilité", "rendez-vous disponible",
        "διαθέσιμ", "ελεύθερο ραντεβ", "موعد متاح", "مواعيد متاح", "أوقات متاح"
    };

    private static readonly string[] NextWeekPhrases = { "следующей недел", "следующую недел", "next week", "semaine prochaine", "επόμενη εβδομάδ", "الأسبوع القادم", "الأسبوع المقبل" };
    private static readonly string[] TomorrowPhrases = { "завтра", "tomorrow", "demain", "αύριο", "غدا", "غدًا" };
    private static readonly string[] TodayPhrases = { "сегодня", "today", "aujourd'hui", "aujourd’hui", "σήμερα", "اليوم" };

    private async Task<DentaResponse?> TrySkillAsync(
        string query, IReadOnlyList<DentaTurn> history, string lang, CancellationToken ct)
    {
        if (ContainsAny(query, new[] { "не могу дышать", "трудно дышать", "затруднено дыхание", "не могу глотать",
            "cannot breathe", "can't breathe", "difficulty breathing", "cannot swallow", "difficulty swallowing",
            "difficulté à respirer", "difficulté à avaler", "δυσκολία στην αναπνοή", "δυσκολία στην κατάποση", "صعوبة التنفس", "صعوبة البلع" }))
            return SkillReply("visit-preparation", T(lang,
                "При затруднении дыхания или глотания нужна срочная медицинская помощь. Обратитесь в местную экстренную службу; не ждите ответа чата или плановой записи.",
                "Difficulty breathing or swallowing requires urgent medical help. Contact local emergency services; do not wait for chat or a routine appointment.",
                "Une difficulté à respirer ou à avaler nécessite une aide médicale urgente. Contactez les services d’urgence locaux sans attendre le chat.",
                "Η δυσκολία στην αναπνοή ή στην κατάποση απαιτεί επείγουσα ιατρική βοήθεια. Επικοινωνήστε με τις τοπικές υπηρεσίες έκτακτης ανάγκης.",
                "تتطلب صعوبة التنفس أو البلع مساعدة طبية عاجلة. اتصل بخدمات الطوارئ المحلية ولا تنتظر المحادثة أو موعداً عادياً."));

        if (ContainsAny(query, new[] { "объясни метрики vision", "что такое iou", "что такое dice", "explain vision metrics", "what is iou", "what is dice", "explique les métriques vision", "εξήγησε τις μετρήσεις vision", "اشرح مقاييس vision" }))
            return SkillReply("dental-studio", T(lang,
                "В Vision Lab IoU измеряет отношение пересечения двух масок к их объединению, Dice — удвоенное пересечение к сумме размеров масок. Precision и Recall описывают точность и полноту положительных пикселей. Сравнение относится только к синтетическому образцу, не к пациенту. Измените шум и пороги, чтобы увидеть различия.",
                "In Vision Lab, IoU is intersection over union of two masks; Dice is twice the intersection divided by the combined mask sizes. Precision and recall describe positive pixels. The comparison concerns a synthetic sample, not a patient. Change noise and thresholds to explore the differences.",
                "Dans Vision Lab, IoU compare l’intersection et l’union des masques ; Dice compare deux fois l’intersection à la somme des tailles. Précision et rappel concernent les pixels positifs. Il s’agit d’un échantillon synthétique, pas d’un patient.",
                "Στο Vision Lab το IoU είναι η τομή προς την ένωση των μασκών· το Dice η διπλή τομή προς το άθροισμα των μεγεθών. Precision και Recall αφορούν θετικά εικονοστοιχεία σε συνθετικό δείγμα, όχι ασθενή.",
                "في Vision Lab يقيس IoU تقاطع القناعين على اتحادهما، ويقيس Dice ضعف التقاطع على مجموع حجميهما. الدقة والاسترجاع يتعلقان بالبكسلات الإيجابية في عينة اصطناعية، وليس بمريض."),
                new DentaLink { Text = "Vision Lab", Url = new DentaStudioCommand("vision").ToUrl() });

        var studioCommand = DentaStudioCommand.Parse(query);
        if (studioCommand is not null)
        {
            return SkillReply("studio-navigation", T(lang,
                "Я подготовила переход в выбранный учебный модуль. Нажмите кнопку, чтобы открыть его с указанными настройками. Это демонстрация, не диагностика.",
                "I prepared a link to the selected educational module. Open it to apply the requested settings. This is a demonstration, not diagnosis.",
                "J’ai préparé un lien vers le module éducatif choisi. Ouvrez-le pour appliquer les paramètres demandés. Il ne s’agit pas d’un diagnostic.",
                "Ετοίμασα σύνδεσμο προς την εκπαιδευτική ενότητα. Ανοίξτε τον για τις επιλεγμένες ρυθμίσεις. Δεν είναι διάγνωση.",
                "جهّزت رابطاً إلى الوحدة التعليمية المختارة. افتحه لتطبيق الإعدادات المطلوبة. هذا عرض تعليمي وليس تشخيصاً."),
                new DentaLink { Text = T(lang, "Открыть модуль", "Open module", "Ouvrir le module", "Άνοιγμα ενότητας", "فتح الوحدة"), Url = studioCommand.ToUrl() });
        }

        if (query is "denta os" or "denta skills" or "навыки денты" or "denta ai skills")
        {
            var menu = SkillReply("knowledge-search", T(lang,
                "Я могу искать свободные слоты, врачей по специальности и цены, показывать проверенные материалы, помочь подготовиться к визиту, открыть Dental Studio и личный кабинет.",
                "I can look up free calendar starts, doctor specialties, prices and reviewed materials, help prepare for a visit, and open Dental Studio or the patient account.",
                "Je peux chercher les créneaux, spécialités, tarifs et documents vérifiés, préparer la visite et ouvrir Dental Studio ou l’espace patient.",
                "Μπορώ να αναζητήσω διαθέσιμες ώρες, ειδικότητες, τιμές και ελεγμένο υλικό, να βοηθήσω στην προετοιμασία και να ανοίξω το Dental Studio ή τον λογαριασμό.",
                "يمكنني البحث عن الأوقات المتاحة والتخصصات والأسعار والمواد المراجعة، والمساعدة في التحضير للزيارة وفتح Dental Studio أو حساب المريض."));
            menu.Suggestions = new()
            {
                T(lang, "Свободные слоты", "Available slots", "Créneaux disponibles", "Διαθέσιμες ώρες", "أوقات متاحة"),
                T(lang, "Как подготовиться к визиту?", "Visit checklist", "Préparer ma visite", "Προετοιμασία επίσκεψης", "الاستعداد للزيارة"),
                T(lang, "Открой 3D анатомию", "Open 3D anatomy", "Ouvre anatomie 3D", "Άνοιξε ανατομία 3D", "افتح تشريح 3D")
            };
            return menu;
        }

        if (ContainsAny(query, new[] { "мои записи", "моя запись", "мой паспорт", "мой зубной паспорт", "my dental passport", "mon passeport", "το διαβατήριό μου", "جواز أسناني", "мой кабинет", "личный кабинет", "my appointments", "my appointment", "patient account", "mes rendez-vous", "mon compte", "τα ραντεβού μου", "λογαριασμός ασθενούς", "مواعيدي", "حسابي" }))
            return SkillReply("patient-account", T(lang,
                "Откройте личный кабинет и войдите в свой аккаунт. Дента не запрашивает и не показывает личные записи в публичном чате.",
                "Open the patient account and sign in. Denta does not retrieve or show personal appointments in public chat.",
                "Ouvrez votre espace patient et connectez-vous. Denta ne consulte ni n'affiche vos rendez-vous personnels dans le chat public.",
                "Ανοίξτε τον λογαριασμό ασθενούς και συνδεθείτε. Η Denta δεν εμφανίζει προσωπικά ραντεβού στη δημόσια συνομιλία.",
                "افتح حساب المريض وسجّل الدخول. لا يعرض المساعد المواعيد الشخصية في المحادثة العامة."),
                new DentaLink { Text = T(lang, "Личный кабинет", "Patient account", "Espace patient", "Λογαριασμός ασθενούς", "حساب المريض"), Url = "/pages/patient-dashboard.html" });

        if (ContainsAny(query, new[] { "dental studio", "дентал студио", "3d анатом", "3d anatomy", "anatomie 3d", "ανατομία 3d", "تشريح ثلاثي الأبعاد", "vision lab" }))
            return SkillReply("dental-studio", T(lang,
                "В Dental Studio откройте «3D Anatomy», выберите зуб и включите интерактивную модель; можно менять видимые слои. Vision Lab использует демонстрационные изображения. Это учебные модули, не диагностика.",
                "In Dental Studio, open 3D Anatomy, select a tooth and load interactive 3D; toggle the visible layers. Vision Lab uses demonstration images. These are educational modules, not diagnosis.",
                "Dans Dental Studio, ouvrez 3D Anatomy, choisissez une dent et chargez la 3D interactive ; changez les couches visibles. Vision Lab utilise des images de démonstration. Ces modules ne sont pas diagnostiques.",
                "Στο Dental Studio ανοίξτε το 3D Anatomy, επιλέξτε δόντι και φορτώστε το διαδραστικό 3D. Το Vision Lab χρησιμοποιεί ενδεικτικές εικόνες. Πρόκειται για εκπαιδευτικά εργαλεία, όχι διάγνωση.",
                "في Dental Studio افتح 3D Anatomy واختر سناً وحمّل النموذج التفاعلي وغيّر الطبقات المرئية. يستخدم Vision Lab صوراً توضيحية. هذه أدوات تعليمية وليست تشخيصاً."),
                new DentaLink { Text = "Dental Studio", Url = "/pages/dental-studio.html" });

        if (ContainsAny(query, new[] { "подготовиться к визит", "подготовиться к при", "что взять на при", "чек-лист визит", "prepare for my visit", "prepare for an appointment", "what to bring to", "visit checklist", "préparer mon rendez-vous", "préparer ma visite", "τι να φέρω", "προετοιμασία επίσκεψης", "الاستعداد للزيارة", "ماذا أحضر" }))
            return SkillReply("visit-preparation", T(lang,
                "Перед визитом проверьте дату и адрес, уточните у администратора необходимые документы и подготовьте вопросы врачу. Индивидуальные медицинские инструкции, включая питание и лекарства, согласуйте с лечащим специалистом.",
                "Before your visit, confirm the date and address, ask reception which documents are needed, and prepare your questions. Discuss individual medical instructions, including food and medication, with your clinician.",
                "Avant la visite, confirmez la date et l'adresse, demandez à l’accueil quels documents apporter et préparez vos questions. Vérifiez les consignes médicales individuelles avec votre praticien.",
                "Πριν την επίσκεψη επιβεβαιώστε ημερομηνία και διεύθυνση, ρωτήστε τη γραμματεία για έγγραφα και ετοιμάστε τις ερωτήσεις σας. Συζητήστε τις ατομικές ιατρικές οδηγίες με τον γιατρό.",
                "قبل الزيارة تأكد من التاريخ والعنوان واسأل الاستقبال عن المستندات المطلوبة وجهّز أسئلتك. ناقش التعليمات الطبية الفردية مع طبيبك."),
                Link(lang, "contact", "/pages/contact.html"));

        // A follow-up may supply a date only after the immediately preceding user
        // request asked for availability. Never use bot/model text as tool arguments.
        var priorUser = history.Where(t => t.Role.Equals("user", StringComparison.OrdinalIgnoreCase))
            .Select(t => Normalize(t.Text)).Reverse().SkipWhile(t => t == query).FirstOrDefault();
        var dateOnlyFollowUp = IsDateFollowUp(query)
            && priorUser is not null && ContainsAny(priorUser, AvailabilityPhrases);
        if (ContainsAny(query, AvailabilityPhrases) || dateOnlyFollowUp)
            return await FindAvailabilityAsync(query, dateOnlyFollowUp ? priorUser : null, lang, ct);

        if (ContainsAny(query, new[] { "источники информации", "проверенные источники", "источники:", "verified sources", "sources:", "sources vérifiées", "sources :", "ελεγμένες πηγές", "πηγές:", "مصادر موثوقة", "المصادر:" }))
            return await FindReviewedSourcesAsync(query, lang, ct);

        return null;
    }

    private static DentaResponse SkillReply(string skill, string reply, params DentaLink[] links) => new()
    {
        Source = "skill",
        Skill = skill,
        Reply = reply,
        Links = links.ToList()
    };

    private static bool IsDateFollowUp(string query) =>
        Regex.IsMatch(query, @"^\d{4}-\d{2}-\d{2}$", RegexOptions.CultureInvariant)
        || TodayPhrases.Contains(query) || TomorrowPhrases.Contains(query)
        || NextWeekPhrases.Any(p => query.StartsWith(p, StringComparison.Ordinal));

    // The clinic calendar uses local wall time. Date-only inputs are exact ISO;
    // no guessing from ambiguous numerals and no fallback to another requested day.
    internal static bool TryAvailabilityRange(string query, DateOnly today, out DateOnly from, out DateOnly to)
    {
        from = today;
        to = today.AddDays(6);
        var iso = Regex.Matches(query, @"(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)", RegexOptions.CultureInvariant);
        if (iso.Count > 1) return false;
        if (iso.Count == 1)
        {
            if (!DateOnly.TryParseExact(iso[0].Value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out from))
                return false;
            to = from;
        }
        else if (ContainsAny(query, NextWeekPhrases))
        {
            var daysUntilMonday = (8 - (int)today.DayOfWeek) % 7;
            from = today.AddDays(daysUntilMonday == 0 ? 7 : daysUntilMonday);
            to = from.AddDays(6);
        }
        else if (ContainsAny(query, new[] { "послезавтра", "day after tomorrow", "après-demain", "μεθαύριο", "بعد غد" })) return false;
        else if (ContainsAny(query, TomorrowPhrases)) from = to = today.AddDays(1);
        else if (ContainsAny(query, TodayPhrases)) from = to = today;
        else if (query.Any(char.IsDigit) || ContainsAny(query, new[] {
            "понедельник", "вторник", "среду", "четверг", "пятниц", "суббот", "воскресен",
            "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
            "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
            "δευτέρ", "τρίτη", "τετάρτη", "πέμπτη", "παρασκευή", "σάββατο", "κυριακή",
            "الاثنين", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد",
            "μεθαύριο", "послезавтра", "day after tomorrow", "après-demain", "بعد غد",
            "месяц", "month", "mois", "μήνα", "شهر" })) return false;

        return from >= today && to.DayNumber - today.DayNumber <= 31;
    }

    private async Task<DentaResponse> FindAvailabilityAsync(string query, string? context, string lang, CancellationToken ct)
    {
        var contact = Link(lang, "contact", "/pages/contact.html");
        if (_scheduling is null || _clock is null)
            return SkillReply("appointment", T(lang, "Календарь недоступен. Уточните время у администратора.", "The calendar is unavailable. Please contact reception.", "Le calendrier est indisponible. Contactez l’accueil.", "Το ημερολόγιο δεν είναι διαθέσιμο. Επικοινωνήστε με τη γραμματεία.", "التقويم غير متاح. تواصل مع الاستقبال."), contact);

        if (!TryAvailabilityRange(query, DateOnly.FromDateTime(_clock.Now), out var from, out var to))
            return SkillReply("appointment", T(lang,
                "Укажите одну дату в формате YYYY-MM-DD в ближайшие 32 дня, «сегодня», «завтра» или «на следующей неделе».",
                "Specify one date in YYYY-MM-DD within the next 32 days, today, tomorrow or next week.",
                "Indiquez une date au format YYYY-MM-DD dans les 32 prochains jours, aujourd’hui, demain ou la semaine prochaine.",
                "Δώστε μία ημερομηνία YYYY-MM-DD εντός 32 ημερών, σήμερα, αύριο ή την επόμενη εβδομάδα.",
                "حدّد تاريخاً بصيغة YYYY-MM-DD خلال 32 يوماً، أو اليوم أو غداً أو الأسبوع القادم."), contact);

        var specialty = ExtractSpecialtyTokens(query + " " + context);
        var doctors = await _db.Doctors.AsNoTracking().Where(d => d.IsActive)
            .OrderBy(d => d.FullName).ThenBy(d => d.Id).Take(30)
            .Select(d => new Doctor { Id = d.Id, FullName = d.FullName, FullNameEn = d.FullNameEn,
                FullNameFr = d.FullNameFr, FullNameEl = d.FullNameEl, FullNameAr = d.FullNameAr,
                Specialization = d.Specialization, Bio = d.Bio })
            .ToListAsync(ct);
        var doctorQuery = query + " " + context;
        // Exact full-name references narrow results. Otherwise the bounded search
        // is by explicit specialty, not a medical assessment of the user's needs.
        var namedDoctors = doctors.Where(d => new[] { d.FullName, d.FullNameEn, d.FullNameFr, d.FullNameEl, d.FullNameAr }
            .Any(name => !string.IsNullOrWhiteSpace(name) && doctorQuery.Contains(Normalize(name), StringComparison.Ordinal))).ToList();
        var pool = namedDoctors.Count > 0 ? namedDoctors : doctors;
        var candidates = pool.Where(d => specialty.Count == 0 || DoctorMatchesSpecialty(d, specialty)).Take(4).ToList();
        var cards = new List<(string Date, string Time, string Doctor)>();
        foreach (var doctor in candidates)
        {
            var result = await _scheduling.GetAvailabilityAsync(doctor.Id, from, to, ct);
            foreach (var day in result.Days)
            {
                // Only publicly available starts; never send blocked slots, appointment
                // IDs, patient names or the calendar's internal conflict reasons.
                var first = day.Slots.FirstOrDefault(slot => slot.IsAvailable);
                if (first is not null) cards.Add((day.Date, first.Time, DisplayDoctorName(doctor, lang)));
            }
        }

        var rows = cards.OrderBy(c => c.Date, StringComparer.Ordinal).ThenBy(c => c.Time, StringComparer.Ordinal)
            .ThenBy(c => c.Doctor, StringComparer.Ordinal).Take(5)
            .Select(c => new DentaSkillCard(c.Doctor, $"{c.Date} · {c.Time}",
                string.CompareOrdinal(c.Date, _clock.Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)) > 0 ? c.Date : null)).ToList();
        var response = SkillReply("appointment", rows.Count == 0
            ? T(lang, "В проверенной части календаря нет подходящего свободного времени. Уточните другие варианты у администратора.",
                "No matching free time was found in the checked part of the calendar. Ask reception about other options.",
                "Aucun créneau correspondant dans la partie du calendrier vérifiée. Demandez d'autres options à l’accueil.",
                "Δεν βρέθηκε διαθέσιμος χρόνος στο τμήμα του ημερολογίου που ελέγχθηκε. Ρωτήστε τη γραμματεία.",
                "لم نجد وقتاً متاحاً في الجزء الذي تم التحقق منه. اسأل الاستقبال عن خيارات أخرى.")
            : T(lang, "Примеры свободных слотов в демонстрационном календаре (локальное время клиники). Показаны примеры для не более 4 врачей; время не зарезервировано. Администратор подтвердит дату и врача после запроса.",
                "Example free starts in the demo calendar (clinic-local time). Examples for up to 4 doctors; nothing is reserved. Reception confirms the date and doctor after a request.",
                "Exemples de créneaux libres dans le calendrier démo (heure locale). Jusqu’à 4 médecins vérifiés ; rien n’est réservé. L’accueil confirme la date et le médecin.",
                "Ενδεικτικές διαθέσιμες ώρες στο δοκιμαστικό ημερολόγιο (τοπική ώρα). Ελέγχθηκαν έως 4 γιατροί. Η γραμματεία επιβεβαιώνει το ραντεβού.",
                "أمثلة لأوقات متاحة في التقويم التجريبي بالتوقيت المحلي. تم التحقق من أربعة أطباء كحد أقصى. لم يتم الحجز؛ يؤكد الاستقبال التاريخ والطبيب."), contact);
        response.Cards = rows;
        // Include dates in plain text too, for speech and clients without card support.
        if (rows.Count > 0) response.Reply += "\n" + string.Join("\n", rows.Select(r => $"{r.Detail} — {r.Title}"));
        response.StartBooking = rows.Any(r => r.RequestDate is not null);
        return response;
    }

    private async Task<DentaResponse> FindReviewedSourcesAsync(string query, string lang, CancellationToken ct)
    {
        // Explicit reviewed-source search is stricter than the installation's
        // configurable general knowledge policy. Only titles and review dates are
        // shared; arbitrary medical prose is not returned as patient instructions.
        var candidates = await _db.ClinicKnowledgeItems.AsNoTracking()
            .Where(k => k.IsActive && k.ReviewedAt.HasValue && k.ReviewedByAdminId.HasValue && k.ReviewedAt.Value >= k.UpdatedAt)
            .OrderBy(k => k.SortOrder).ThenBy(k => k.Id).Take(200).ToListAsync(ct);
        var terms = Regex.Replace(query, @"(?:источники информации|проверенные источники|источники:|verified sources|sources:|sources vérifiées|sources :|ελεγμένες πηγές|πηγές:|مصادر موثوقة|المصادر:)", "", RegexOptions.IgnoreCase).Trim();
        var matched = ChatKnowledgeService.SelectManagedKnowledge(candidates, terms, 5);
        var answer = SkillReply("knowledge-search", matched.Count == 0
            ? T(lang, "Не нашла подходящих проверенных материалов. Уточните информацию у администратора.", "No matching reviewed materials found. Please ask reception.", "Aucun document vérifié correspondant. Contactez l’accueil.", "Δεν βρέθηκε σχετικό ελεγμένο υλικό. Ρωτήστε τη γραμματεία.", "لم نجد مواد مراجعة مطابقة. اسأل الاستقبال.")
            : T(lang, "Найдены записи базы знаний, проверенные администратором проекта. Это не медицинские рекомендации и не независимые клинические источники.", "Found knowledge records reviewed by the project administrator. These are not medical recommendations or independent clinical sources.", "Documents de la base validés par l’administrateur du projet. Ce ne sont ni des recommandations médicales ni des sources cliniques indépendantes.", "Βρέθηκαν εγγραφές γνώσης ελεγμένες από τον διαχειριστή του έργου, όχι ιατρικές οδηγίες ή ανεξάρτητες πηγές.", "تم العثور على سجلات راجعها مسؤول المشروع، وليست توصيات طبية أو مصادر سريرية مستقلة."), Link(lang, "contact", "/pages/contact.html"));
        answer.Cards = matched.Select(k => new DentaSkillCard(k.Title,
            T(lang, "Проверено", "Reviewed", "Vérifié", "Ελέγχθηκε", "تمت المراجعة") + " · " +
            k.ReviewedAt!.Value.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))).ToList();
        if (answer.Cards.Count > 0) answer.Reply += "\n" + string.Join("\n", answer.Cards.Select(c => $"{c.Title} — {c.Detail}"));
        return answer;
    }
}
