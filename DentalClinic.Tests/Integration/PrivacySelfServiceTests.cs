using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DentalClinic.Data;
using DentalClinic.Models;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
namespace DentalClinic.Tests.Integration;
public class PrivacySelfServiceTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;
    public PrivacySelfServiceTests(CustomWebApplicationFactory factory) => _factory = factory;
    [Fact]
    public async Task ExportRequiresSessionAndPasswordAndDoesNotExposeOtherPatients()
    {
        using var anonymous = _factory.CreateClient();
        var unauth = await anonymous.PostAsJsonAsync("/api/privacy-export",new { password="Password123!" });
        Assert.Equal(HttpStatusCode.Unauthorized,unauth.StatusCode);
        using var client = _factory.CreateClient();
        var email = $"privacy-{Guid.NewGuid():N}@example.com";
        var registered=await client.PostAsJsonAsync("/api/auth/register",new RegisterRequest {
            FirstName="Privacy tester",Email=email,Password="Password123!" });
        Assert.Equal(HttpStatusCode.OK,registered.StatusCode);
        using (var scope = _factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            var other = new Patient { FirstName="OtherPrivacyMarker", Email=$"other-export-{Guid.NewGuid():N}@example.com", PasswordHash="not-used" };
            db.Patients.Add(other);
            await db.SaveChangesAsync();
            db.Reviews.Add(new Review { PatientId=other.Id, Rating=5, Text="OtherPatientPrivateReviewMarker", Status="pending" });
            await db.SaveChangesAsync();
        }
        var bad=await client.PostAsJsonAsync("/api/privacy-export",new {password="WrongPassword123!"});
        Assert.Equal(HttpStatusCode.Forbidden,bad.StatusCode);
        var good=await client.PostAsJsonAsync("/api/privacy-export",new {password="Password123!"});
        Assert.Equal(HttpStatusCode.OK,good.StatusCode);
        Assert.True(good.Headers.CacheControl?.NoStore == true);
        var json=await good.Content.ReadAsStringAsync();
        using var doc=JsonDocument.Parse(json);
        Assert.Equal(email,doc.RootElement.GetProperty("profile").GetProperty("email").GetString());
        Assert.False(doc.RootElement.GetProperty("completeDataAccessResponse").GetBoolean());
        Assert.DoesNotContain("passwordHash",json,StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("tokenVersion",json,StringComparison.OrdinalIgnoreCase);
        Assert.DoesNotContain("OtherPatientPrivateReviewMarker",json);
        Assert.DoesNotContain("OtherPrivacyMarker",json);
    }
    [Fact]
    public async Task PendingDeletionRequestCanBeWithdrawnOnlyByOwner()
    {
        using var owner=_factory.CreateClient();
        var reg=await owner.PostAsJsonAsync("/api/auth/register",new RegisterRequest {
            FirstName="Owner",Email=$"owner-{Guid.NewGuid():N}@example.com",Password="Password123!" });
        Assert.Equal(HttpStatusCode.OK,reg.StatusCode);
        var created=await owner.PostAsJsonAsync("/api/privacy-requests",new {kind="deletion"});
        Assert.Equal(HttpStatusCode.OK,created.StatusCode);
        var receipt=await created.Content.ReadFromJsonAsync<JsonElement>();
        var id=receipt.GetProperty("id").GetInt32();
        using var other=_factory.CreateClient();
        var reg2=await other.PostAsJsonAsync("/api/auth/register",new RegisterRequest {
            FirstName="Other",Email=$"other-{Guid.NewGuid():N}@example.com",Password="Password123!" });
        Assert.Equal(HttpStatusCode.OK,reg2.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound,(await other.PostAsJsonAsync($"/api/privacy-requests/{id}/withdraw",new {})).StatusCode);
        Assert.Equal(HttpStatusCode.NoContent,(await owner.PostAsJsonAsync($"/api/privacy-requests/{id}/withdraw",new {})).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict,(await owner.PostAsJsonAsync($"/api/privacy-requests/{id}/withdraw",new {})).StatusCode);
    }
}
