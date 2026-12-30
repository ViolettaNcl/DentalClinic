using DentalClinic.Models;
using DentalClinic.Services;
using Xunit;

namespace DentalClinic.Tests.Unit;

public class DentaStudioCommandTests
{
    [Theory]
    [InlineData("Дента, покажи пульпу зуба 26")]
    [InlineData("Show tooth 26 pulp")]
    [InlineData("Montre dent 26 pulpe")]
    [InlineData("Δείξε δόντι 26 πολφό")]
    [InlineData("افتح لب السن 26")]
    public void NavigationCommandsAreMultilingualAndBounded(string prompt)
    {
        var command = DentaStudioCommand.Parse(prompt);
        Assert.NotNull(command);
        Assert.Equal("/pages/dental-studio.html?panel=anatomy&tooth=26&layer=pulp", command.ToUrl());
        Assert.True(DentaLinkPolicy.IsAllowedInternalUrl(command.ToUrl()));
    }

    [Theory]
    [InlineData("Open Vision Lab", "vision")]
    [InlineData("Открой цифровой двойник", "twin")]
    [InlineData("Open Dental Passport", "passport")]
    [InlineData("Show forecast", "analytics")]
    [InlineData("Take a tour", "tour")]
    public void SafeModules(string prompt, string panel) =>
        Assert.Equal("/pages/dental-studio.html?panel=" + panel, DentaStudioCommand.Parse(prompt)?.ToUrl());

    [Theory]
    [InlineData("Open tooth 99")]
    [InlineData("Open tooth 26 and 36")]
    [InlineData("Open dentist")]
    [InlineData("Show price for tooth 26")]
    [InlineData("Open my dental passport")]
    [InlineData("Open 3D diagnosis")]
    [InlineData("Tell me about teeth")]
    [InlineData("https://example.com")]
    public void AmbiguousOrUnsupportedCommandsDoNotNavigate(string prompt)
        => Assert.Null(DentaStudioCommand.Parse(prompt));

    [Fact]
    public void ConstructedInvalidActionsCannotCreateUrls()
    {
        Assert.Throws<InvalidOperationException>(() => new DentaStudioCommand("admin").ToUrl());
        Assert.Throws<InvalidOperationException>(() => new DentaStudioCommand("vision", 26).ToUrl());
        Assert.Throws<InvalidOperationException>(() => new DentaStudioCommand("anatomy", 26, "other").ToUrl());
        Assert.All(DentaSkillDiagnostics.Run(), check => Assert.True(check.Passed, check.Name));
    }

    [Fact]
    public void OperationalMetricsSeparateLocalGeminiFailureAndElapsedTime()
    {
        var m = new DentaSkillMetrics();
        m.Record(DentaProviderResult.Ok(new DentaResponse { Skill = "studio-navigation" }), TimeSpan.FromMilliseconds(20));
        m.Record(DentaProviderResult.Ok(new DentaResponse { Source = "gemini" }), TimeSpan.FromMilliseconds(200));
        m.Record(DentaProviderResult.Failed(DentaFailureKind.RateLimited), TimeSpan.FromMilliseconds(80));
        var s = m.Snapshot();
        Assert.Equal(3L, s.TotalCalls);
        Assert.Equal(1L, s.LocalAnswers);
        Assert.Equal(1L, s.GeminiAnswers);
        Assert.Equal(1L, s.ProviderFailures);
        Assert.Equal(100L, s.AverageMs);
        Assert.Equal(1L, s.FailureKinds["RateLimited"]);
        Assert.Equal(1L, s.Counts["studio-navigation"]);
    }
}
