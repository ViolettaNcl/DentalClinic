using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DentalClinic.Data;
using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace DentalClinic.Tests.Integration;
public class MarketingComplianceTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory factory;
    public MarketingComplianceTests(CustomWebApplicationFactory factory) => this.factory=factory;
    private static async Task Register(HttpClient client)
    {
        var response=await client.PostAsJsonAsync("/api/auth/register",new RegisterRequest {
            FirstName="Demo",Email=$"marketing-{Guid.NewGuid():N}@example.com",Password="Password123!" });
        Assert.Equal(HttpStatusCode.OK,response.StatusCode);
    }
    [Fact]
    public async Task DefaultIsOffAndRefusalIsRecorded()
    {
        using var app=factory.WithWebHostBuilder(b=>b.ConfigureAppConfiguration((_,c)=>c.AddInMemoryCollection(new Dictionary<string,string?>{["Compliance:EnableMarketingOptIn"]="false"})));
        using var anonymous=app.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized,(await anonymous.GetAsync("/api/marketing-preferences")).StatusCode);
        using var client=app.CreateClient();await Register(client);
        var state=await client.GetFromJsonAsync<JsonElement>("/api/marketing-preferences");
        Assert.False(state.GetProperty("allowed").GetBoolean());Assert.False(state.GetProperty("optInAvailable").GetBoolean());
        Assert.Equal(HttpStatusCode.Conflict,(await client.PostAsJsonAsync("/api/marketing-preferences",new {allowed=true,version=MarketingPreferencePolicy.Version})).StatusCode);
        Assert.Equal(HttpStatusCode.OK,(await client.PostAsJsonAsync("/api/marketing-preferences",new {allowed=false})).StatusCode);
        var history=await client.GetFromJsonAsync<JsonElement>("/api/marketing-preferences/history");
        Assert.Single(history.EnumerateArray());Assert.False(history[0].GetProperty("allowed").GetBoolean());
        using var other=app.CreateClient();await Register(other);
        Assert.Empty((await other.GetFromJsonAsync<JsonElement>("/api/marketing-preferences/history")).EnumerateArray());
    }
    [Fact]
    public async Task OptInRequiresCurrentNoticeAndFormalOptOutOverridesIt()
    {
        using var app=factory.WithWebHostBuilder(b=>b.ConfigureAppConfiguration((_,c)=>c.AddInMemoryCollection(new Dictionary<string,string?>{["Compliance:EnableMarketingOptIn"]="true"})));
        using var client=app.CreateClient();await Register(client);
        Assert.Equal(HttpStatusCode.BadRequest,(await client.PostAsJsonAsync("/api/marketing-preferences",new {version=MarketingPreferencePolicy.Version})).StatusCode);
        Assert.Equal(HttpStatusCode.Conflict,(await client.PostAsJsonAsync("/api/marketing-preferences",new {allowed=true,version="old"})).StatusCode);
        var accepted=await client.PostAsJsonAsync("/api/marketing-preferences",new {allowed=true,version=MarketingPreferencePolicy.Version});
        Assert.Equal(HttpStatusCode.OK,accepted.StatusCode);Assert.True((await accepted.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("allowed").GetBoolean());
        Assert.Equal(HttpStatusCode.OK,(await client.PostAsJsonAsync("/api/privacy-requests",new {kind="marketing-opt-out"})).StatusCode);
        var state=await client.GetFromJsonAsync<JsonElement>("/api/marketing-preferences");
        Assert.False(state.GetProperty("allowed").GetBoolean());Assert.True(state.GetProperty("suppressedByRequest").GetBoolean());
        Assert.Equal(HttpStatusCode.Conflict,(await client.PostAsJsonAsync("/api/marketing-preferences",new {allowed=true,version=MarketingPreferencePolicy.Version})).StatusCode);
    }
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task OverviewRequiresSuperAdminAndNeverClaimsClearance(bool super)
    {
        var email=$"overview-{Guid.NewGuid():N}@example.com";
        const string password="AdminTestPassword1!";
        using(var scope=factory.Services.CreateScope()){
            var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
            db.Admins.Add(new Admin {Email=email,PasswordHash=BCrypt.Net.BCrypt.HashPassword(password),IsSuperAdmin=super});
            await db.SaveChangesAsync();
        }
        using var client=factory.CreateClient();
        Assert.Equal(HttpStatusCode.Unauthorized,(await client.GetAsync("/api/compliance-overview")).StatusCode);
        Assert.Equal(HttpStatusCode.OK,(await client.PostAsJsonAsync("/api/auth/admin/login",new LoginRequest {Email=email,Password=password})).StatusCode);
        var response=await client.GetAsync("/api/compliance-overview");
        Assert.Equal(super?HttpStatusCode.OK:HttpStatusCode.Forbidden,response.StatusCode);
        if(super){var json=await response.Content.ReadFromJsonAsync<JsonElement>();Assert.False(json.GetProperty("commercialClearance").GetBoolean());Assert.False(json.GetProperty("automaticMedicalDeletion").GetBoolean());Assert.True(json.GetProperty("chatRetention").GetProperty("messageRetentionDays").GetInt32()>0);}
    }
}
