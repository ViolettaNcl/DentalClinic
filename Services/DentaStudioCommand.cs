using System.Globalization;
using System.Text.RegularExpressions;

namespace DentalClinic.Services;

/// <summary>Explicit public UI navigation only. No model-generated actions, arbitrary URLs or clinical interpretation.</summary>
public sealed record DentaStudioCommand(string Panel, int? Tooth = null, string? Layer = null)
{
    private static bool Has(string query, params string[] phrases) => phrases.Any(p => query.Contains(p, StringComparison.Ordinal));

    public static DentaStudioCommand? Parse(string? message)
    {
        var q = (message ?? "").Trim().ToLowerInvariant();
        if (q.Length == 0 || q.Length > 800) return null;
        if (!Has(q, "открой", "покажи", "перейди", "экскурси", "open ", "show ", "go to ", "take a tour", "studio tour", "ouvre", "montre", "visite guidée", "άνοιξε", "δείξε", "ξενάγηση", "افتح", "أرني", "جولة")) return null;

        if (Has(q, "диагноз", "диагност", "поставь диагноз", "diagnose", "diagnosis", "diagnostic", "διάγνω", "تشخيص")) return null;

        if (Has(q, "мой паспорт", "мой зубной паспорт", "my dental passport", "mon passeport", "το διαβατήριό μου", "جواز أسناني",
            "price", "стоимость", "сколько стоит", "prix", "tarif", "κόστος", "سعر")) return null;

        if (Has(q, "vision lab", "сегментац", "segmentation", "τμηματοποίη", "تجزئة")) return new("vision");
        if (Has(q, "clinic twin", "digital twin", "двойник", "jumeau numérique", "ψηφιακό δίδυμο", "التوأم الرقمي")) return new("twin");
        if (Has(q, "dental passport", "паспорт", "passeport dentaire", "οδοντικό διαβατήριο", "جواز الأسنان")) return new("passport");
        if (Has(q, "forecast", "прогноз", "prévision", "πρόβλεψη", "توقع")) return new("analytics");
        if (Has(q, "экскурси", "take a tour", "studio tour", "visite guidée", "ξενάγηση", "جولة")) return new("tour");

        if (!Has(q, "3d", "анатом", "зуб", "tooth", "anatom", "dent", "δόντι", "ανατομ", "سن", "تشريح", "пульп", "pulp", "pulpe", "πολφ", "لب السن", "дентин", "dentin", "dentine", "οδοντίνη", "العاج", "эмал", "enamel", "émail", "σμάλτο", "المينا")) return null;
        // Don't treat a request to show a dentist as a tooth model.
        if (Has(q, "врач", "доктор", "dentist", "doctor", "médecin", "dentiste", "γιατρ", "οδοντίατρ", "طبيب") &&
            !Has(q, "3d", "анатом", "anatom", "ανατομ", "تشريح")) return null;
        var numbers = Regex.Matches(q, @"(?<![\p{L}\d])\d{2,}(?![\p{L}\d])", RegexOptions.CultureInvariant);
        if (numbers.Count > 1) return null;
        int? tooth = null;
        if (numbers.Count == 1)
        {
            if (!int.TryParse(numbers[0].Value, NumberStyles.None, CultureInfo.InvariantCulture, out var n) ||
                n / 10 is < 1 or > 4 || n % 10 is < 1 or > 8) return null;
            tooth = n;
        }
        var layer = Has(q, "пульп", "pulp", "pulpe", "πολφ", "لب السن") ? "pulp"
            : Has(q, "дентин", "dentin", "dentine", "οδοντίνη", "العاج") ? "dentin"
            : Has(q, "эмал", "enamel", "émail", "σμάλτο", "المينا") ? "outer" : null;
        return new("anatomy", tooth, layer);
    }

    public string ToUrl()
    {
        if (Panel is not ("anatomy" or "passport" or "twin" or "analytics" or "vision" or "tour"))
            throw new InvalidOperationException("Unknown studio panel");
        if (Tooth is int n && (Panel != "anatomy" || n / 10 is < 1 or > 4 || n % 10 is < 1 or > 8))
            throw new InvalidOperationException("Invalid tooth number");
        if (Layer is not null && (Panel != "anatomy" || Layer is not ("outer" or "dentin" or "pulp")))
            throw new InvalidOperationException("Unknown tissue layer");
        return "/pages/dental-studio.html?panel=" + Panel
            + (Tooth.HasValue ? "&tooth=" + Tooth.Value.ToString(CultureInfo.InvariantCulture) : "")
            + (Layer is not null ? "&layer=" + Layer : "");
    }
}
