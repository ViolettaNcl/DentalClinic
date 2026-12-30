namespace DentalClinic.Services;

/// <summary>Fixed-cardinality, process-local operational counters. No text, IDs or patient data.</summary>
public sealed class DentaSkillMetrics
{
    private static readonly string[] Routes =
    {
        "appointment", "doctor-matching", "price-estimate", "knowledge-search",
        "visit-preparation", "dental-studio", "patient-account", "clinic-router", "gemini", "failure"
    };
    private readonly object _gate = new();
    private readonly Dictionary<string, long> _counts = Routes.ToDictionary(route => route, _ => 0L);
    private readonly DateTimeOffset _startedAt = DateTimeOffset.UtcNow;

    public void Record(DentaProviderResult result)
    {
        var route = !result.Success ? "failure"
            : result.Response!.Skill ?? (result.Response.Source.StartsWith("gemini", StringComparison.Ordinal) ? "gemini" : "clinic-router");
        lock (_gate)
        {
            if (!_counts.ContainsKey(route)) route = "clinic-router";
            _counts[route]++;
        }
    }

    public DentaSkillSnapshot Snapshot()
    {
        lock (_gate) return new(_startedAt, new Dictionary<string, long>(_counts));
    }
}

public sealed record DentaSkillSnapshot(DateTimeOffset StartedAt, IReadOnlyDictionary<string, long> Counts);
