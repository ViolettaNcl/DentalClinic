using DentalClinic.Models;

namespace DentalClinic.Services;

/// <summary>
/// Orchestrates Denta: authoritative SQL/config answers first, Gemini only when
/// natural-language reasoning or a general dental explanation is actually needed.
/// </summary>
public sealed class DentaAssistantService
{
    private readonly DentaClinicRouter _router;
    private readonly DentaAiService _ai;
    private readonly DentaSkillMetrics? _metrics;

    public DentaAssistantService(DentaClinicRouter router, DentaAiService ai, DentaSkillMetrics? metrics = null)
    {
        _router = router;
        _ai = ai;
        _metrics = metrics;
    }

    public async Task<DentaProviderResult> AnswerAsync(
        string message,
        IReadOnlyList<DentaTurn> history,
        string language,
        CancellationToken cancellationToken)
    {
        var started = System.Diagnostics.Stopwatch.GetTimestamp();
        var direct = await _router.TryAnswerAsync(
            message,
            history,
            language,
            cancellationToken);

        var result = direct is not null
            ? DentaProviderResult.Ok(direct, model: null)
            : await _ai.GenerateAsync(message, history, language, cancellationToken);

        _metrics?.Record(result, System.Diagnostics.Stopwatch.GetElapsedTime(started));
        return result;
    }
}
