using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DentalClinic.Data;
using DentalClinic.Models;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
namespace DentalClinic.Tests.Integration;
public sealed class SystemHealthAccessTests : IClassFixture<CustomWebApplicationFactory>
{
 private readonly CustomWebApplicationFactory factory;
 public SystemHealthAccessTests(CustomWebApplicationFactory factory)=>this.factory=factory;
 [Theory]
 [InlineData(true)]
 [InlineData(false)]
 public async Task HealthSnapshotRequiresSuperAdminAndExposesOnlyAggregateData(bool super)
 {
  var email=$"system-health-{Guid.NewGuid():N}@example.com";const string password="AdminTestPassword1!";
  using(var scope=factory.Services.CreateScope()){
   var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
   db.Admins.Add(new Admin{Email=email,PasswordHash=BCrypt.Net.BCrypt.HashPassword(password),IsSuperAdmin=super});
   await db.SaveChangesAsync();
  }
  using var client=factory.CreateClient();
  var denied=await client.GetAsync("/api/system-health");Assert.Equal(HttpStatusCode.Unauthorized,denied.StatusCode);Assert.True(denied.Headers.CacheControl?.NoStore==true);
  Assert.Equal(HttpStatusCode.OK,(await client.PostAsJsonAsync("/api/auth/admin/login",new LoginRequest{Email=email,Password=password})).StatusCode);
  var response=await client.GetAsync("/api/system-health");Assert.Equal(super?HttpStatusCode.OK:HttpStatusCode.Forbidden,response.StatusCode);
  if(!super)return;
  var raw=await response.Content.ReadAsStringAsync();using var parsed=JsonDocument.Parse(raw);var x=parsed.RootElement;
  Assert.Equal(14,x.GetProperty("signals").GetArrayLength());Assert.True(x.GetProperty("databaseReadSucceeded").GetBoolean());
  Assert.True(x.GetProperty("readOnly").GetBoolean());Assert.False(x.GetProperty("automaticRepair").GetBoolean());Assert.False(x.GetProperty("jobExecutionVerified").GetBoolean());Assert.False(x.GetProperty("commercialClearance").GetBoolean());
  Assert.DoesNotContain(email,raw);Assert.DoesNotContain(password,raw);Assert.True(response.Headers.CacheControl?.NoStore==true);
 }
}
