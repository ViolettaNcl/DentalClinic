using System.Net;
using System.Text.Json;
using DentalClinic.HealthChecks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

namespace DentalClinic.Tests.Integration;

public sealed class DeploymentRevisionTests : IClassFixture<CustomWebApplicationFactory>
{
    private const string Sha = "0123456789abcdef0123456789abcdef01234567";
    private readonly CustomWebApplicationFactory _factory;
    public DeploymentRevisionTests(CustomWebApplicationFactory factory) => _factory = factory;

    [Fact]
    public void NormalizesAndReconcilesTrustedInputs()
    {
        Assert.Equal(Sha, new DeploymentRevision(Sha.ToUpperInvariant(), Sha).Value);
        Assert.Equal(Sha, new DeploymentRevision(Sha, null).Value);
        Assert.Equal(Sha, new DeploymentRevision(null, Sha).Value);
        Assert.Null(new DeploymentRevision(Sha, new string('a', 40)).Value);
        Assert.Null(new DeploymentRevision(null, null).Value);
    }

    [Theory]
    [InlineData("short")]
    [InlineData("not-a-commit")]
    [InlineData("0123456789abcdef0123456789abcdef0123456g")]
    [InlineData("0123456789abcdef0123456789abcdef01234567 ")]
    [InlineData("private-connection-string")]
    public void MalformedInputCannotBecomeEvidence(string invalid)
    {
        Assert.Null(new DeploymentRevision(invalid, Sha).Value);
        Assert.Null(new DeploymentRevision(Sha, invalid).Value);
        Assert.Null(new DeploymentRevision(null, invalid).Value);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task PublicEndpointExposesOnlyValidatedRevisionAndDoesNotCache(bool known)
    {
        using var factory = _factory.WithWebHostBuilder(builder => builder.ConfigureServices(services =>
        {
            services.RemoveAll<DeploymentRevision>();
            services.AddSingleton(new DeploymentRevision(known ? Sha : "private-connection-string", null));
        }));
        using var client = factory.CreateClient();
        using var response = await client.GetAsync("/health/revision");
        Assert.Equal(known ? HttpStatusCode.OK : HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.True(response.Headers.CacheControl?.NoStore == true);
        using var json = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        Assert.Single(json.RootElement.EnumerateObject());
        var revision = json.RootElement.GetProperty("revision");
        if (known) Assert.Equal(Sha, revision.GetString());
        else Assert.Equal(JsonValueKind.Null, revision.ValueKind);
        using var health = await client.GetAsync("/health");
        Assert.Equal(HttpStatusCode.OK, health.StatusCode);
    }
}
