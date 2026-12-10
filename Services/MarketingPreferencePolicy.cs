using DentalClinic.Data;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Services;

public sealed record MarketingPreferenceState(bool Allowed, bool OptInAvailable, bool SuppressedByRequest, DateTime? UpdatedAt, string? Version);
public static class MarketingPreferencePolicy
{
    public const string Version = "marketing-2026-12-10-v1";
    // Existing opt-out instructions are conservatively honored even after admin closure.
    // Re-enabling after a formal opt-out requires a future reviewed resubscription process.
    public static async Task<MarketingPreferenceState> ReadAsync(ApplicationDbContext db, IConfiguration config, int patientId, CancellationToken ct)
    {
        var latest = await db.MarketingPreferenceEvents.AsNoTracking().Where(e => e.PatientId == patientId)
            .OrderByDescending(e => e.Id).Select(e => new { e.Allowed,e.Version,e.CreatedAt }).FirstOrDefaultAsync(ct);
        var suppressed = await db.PrivacyRequests.AsNoTracking().AnyAsync(r => r.PatientId == patientId && r.Kind == "marketing-opt-out", ct);
        var available = config.GetValue<bool>("Compliance:EnableMarketingOptIn") && !suppressed;
        return new MarketingPreferenceState(available && latest?.Allowed == true && latest.Version == Version,
            available, suppressed, latest?.CreatedAt, latest?.Version);
    }
}
