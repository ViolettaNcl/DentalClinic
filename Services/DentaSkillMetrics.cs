namespace DentalClinic.Services;

/// <summary>Fixed-cardinality, process-local operational counters. No text, IDs or patient data.</summary>
public sealed class DentaSkillMetrics
{
    private static readonly string[] Routes =
    {
        "appointment", "doctor-matching", "price-estimate", "knowledge-search",
        "visit-preparation", "dental-studio", "studio-navigation", "patient-account", "clinic-router", "gemini", "failure"
    };
    private readonly object _gate = new();
    private readonly Dictionary<string, long> _counts = Routes.ToDictionary(route => route, _ => 0L);
    private readonly DateTimeOffset _startedAt = DateTimeOffset.UtcNow;

    private long _totalElapsedMs;
    private long _timedCalls;
    private readonly Dictionary<string, long> _failureKinds = Enum.GetValues<DentaFailureKind>()
        .Where(k => k != DentaFailureKind.None).ToDictionary(k => k.ToString(), _ => 0L);

    public void Record(DentaProviderResult result, TimeSpan? elapsed = null)
    {
        var route = !result.Success ? "failure"
            : result.Response!.Skill ?? (result.Response.Source.StartsWith("gemini", StringComparison.Ordinal) ? "gemini" : "clinic-router");
        lock (_gate)
        {
            if (!_counts.ContainsKey(route)) route = "clinic-router";
            _counts[route]++;
            if (elapsed is { } duration && duration >= TimeSpan.Zero)
            {
                _totalElapsedMs += (long)Math.Min(duration.TotalMilliseconds, 600_000);
                _timedCalls++;
            }
            if (!result.Success && _failureKinds.ContainsKey(result.Failure.ToString())) _failureKinds[result.Failure.ToString()]++;
        }
    }

    public DentaSkillSnapshot Snapshot()
    {
        lock (_gate)
        {
            var total = _counts.Values.Sum();
            var local = total - _counts["gemini"] - _counts["failure"];
            return new(_startedAt, new Dictionary<string, long>(_counts), total, local, _counts["gemini"], _counts["failure"],
                _timedCalls == 0 ? null : (long?)Math.Round((double)_totalElapsedMs / _timedCalls),
                new Dictionary<string, long>(_failureKinds));
        }
    }
}

public sealed record DentaSkillSnapshot(DateTimeOffset StartedAt, IReadOnlyDictionary<string, long> Counts,
    long TotalCalls, long LocalAnswers, long GeminiAnswers, long ProviderFailures, long? AverageMs,
    IReadOnlyDictionary<string, long> FailureKinds);
