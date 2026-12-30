namespace DentalClinic.Services;

/// <summary>Small deterministic diagnostic checks, not a medical accuracy evaluation.</summary>
public static class DentaSkillDiagnostics
{
    public static IReadOnlyList<DentaDiagnosticResult> Run()
    {
        var date = new DateOnly(2026, 9, 7);
        return new DentaDiagnosticResult[]
        {
            new("studio-navigation", DentaStudioCommand.Parse("Show tooth 26 pulp")?.ToUrl() == "/pages/dental-studio.html?panel=anatomy&tooth=26&layer=pulp"),
            new("invalid-tooth", DentaStudioCommand.Parse("Show tooth 99") is null),
            new("clinical-boundary", DentaStudioCommand.Parse("Open 3D diagnosis") is null),
            new("external-link-blocked", !DentaLinkPolicy.IsAllowedInternalUrl("https://example.com")),
            new("invalid-calendar-date", !DentaClinicRouter.TryAvailabilityRange("Available slots 2026-02-31", date, out _, out _))
        };
    }
}

public sealed record DentaDiagnosticResult(string Name, bool Passed);
