using System.Globalization;
using System.Text;
using System.Xml;
using System.Xml.Linq;

namespace DentalClinic.Services;

public sealed record CurrencyRateSnapshot(string Base, DateOnly RateDate, DateTimeOffset CheckedAt,
    IReadOnlyDictionary<string, decimal> Rates, bool IsStale, string Source);

/// <summary>Official daily reference rates, not executable FX trades. Single-flight refresh per host.</summary>
public sealed class CurrencyRateService(IHttpClientFactory clients, TimeProvider clock, ILogger<CurrencyRateService> logger)
{
    public const string SourceUrl = "https://www.cbr.ru/scripts/XML_daily.asp";
    private readonly SemaphoreSlim refreshLock = new(1, 1);
    private CurrencyRateSnapshot? snapshot;
    private DateTimeOffset retryAfter = DateTimeOffset.MinValue;
    private bool lastAttemptFailed;
    private static readonly string[] Quotes = ["USD", "EUR", "DZD"];

    public async Task<CurrencyRateSnapshot?> GetAsync(CancellationToken cancellationToken)
    {
        await refreshLock.WaitAsync(cancellationToken);
        try
        {
            var now = clock.GetUtcNow();
            if (now >= retryAfter)
            {
                try
                {
                    using var client = clients.CreateClient("official-exchange-rates");
                    using var response = await client.GetAsync(SourceUrl, cancellationToken);
                    response.EnsureSuccessStatusCode();
                    await using var stream = await response.Content.ReadAsStreamAsync(cancellationToken);
                    var candidate = Parse(stream, clock.GetUtcNow());
                    if (snapshot is not null && candidate.RateDate < snapshot.RateDate)
                        throw new FormatException("Official rate date regressed.");
                    snapshot = candidate;
                    lastAttemptFailed = false;
                    retryAfter = clock.GetUtcNow().AddHours(1);
                }
                catch (Exception ex) when (ex is HttpRequestException or XmlException or FormatException or IOException or OverflowException or TaskCanceledException or ArgumentException)
                {
                    cancellationToken.ThrowIfCancellationRequested();
                    lastAttemptFailed = true;
                    retryAfter = clock.GetUtcNow().AddMinutes(5);
                    logger.LogWarning(ex, "Official currency rates unavailable; retaining last valid snapshot.");
                }
            }

            var today = DateOnly.FromDateTime(clock.GetUtcNow().UtcDateTime.AddHours(3));
            if (snapshot is null || today.DayNumber - snapshot.RateDate.DayNumber > 7)
                return null;
            return snapshot with { IsStale = lastAttemptFailed || today.DayNumber - snapshot.RateDate.DayNumber > 3 };
        }
        finally { refreshLock.Release(); }
    }

    public static CurrencyRateSnapshot Parse(Stream xml, DateTimeOffset checkedAt)
    {
        Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);
        using var reader = XmlReader.Create(xml, new XmlReaderSettings
        {
            DtdProcessing = DtdProcessing.Prohibit,
            XmlResolver = null,
            MaxCharactersInDocument = 256 * 1024
        });
        var root = XDocument.Load(reader).Root;
        if (root?.Name.LocalName != "ValCurs" ||
            !DateOnly.TryParseExact((string?)root.Attribute("Date"), "dd.MM.yyyy", CultureInfo.InvariantCulture,
                DateTimeStyles.None, out var date))
            throw new FormatException("Missing official rate date.");

        var today = DateOnly.FromDateTime(checkedAt.UtcDateTime.AddHours(3));
        if (date > today.AddDays(1) || today.DayNumber - date.DayNumber > 7)
            throw new FormatException("Official rate date is outside the acceptable window.");

        var rates = new Dictionary<string, decimal>(StringComparer.Ordinal) { ["RUB"] = 1m };
        foreach (var code in Quotes)
        {
            var rows = root.Elements("Valute").Where(row => (string?)row.Element("CharCode") == code).ToArray();
            if (rows.Length != 1) throw new FormatException("Missing or duplicate rate: " + code);
            if (!decimal.TryParse((string?)rows[0].Element("Nominal"), NumberStyles.None, CultureInfo.InvariantCulture, out var nominal)
                || !decimal.TryParse((string?)rows[0].Element("Value"), NumberStyles.AllowDecimalPoint,
                    CultureInfo.GetCultureInfo("ru-RU"), out var value)
                || nominal <= 0 || value <= 0)
                throw new FormatException("Invalid rate: " + code);
            // CBR reports RUB per nominal units (DZD is typically quoted per 100).
            rates[code] = nominal / value;
        }
        return new CurrencyRateSnapshot("RUB", date, checkedAt,
            new System.Collections.ObjectModel.ReadOnlyDictionary<string, decimal>(rates), false, "CBR");
    }
}
