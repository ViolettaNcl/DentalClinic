using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using DentalClinic.Data;
using DentalClinic.Models;
using Microsoft.Extensions.DependencyInjection;
using Xunit;
namespace DentalClinic.Tests.Integration;
public sealed class ComplianceAuditTests : IClassFixture<CustomWebApplicationFactory>
{
 private readonly CustomWebApplicationFactory factory;
 public ComplianceAuditTests(CustomWebApplicationFactory factory)=>this.factory=factory;
 [Fact]
 public async Task OnlySuperAdminCanReviewAndReadAuditAndEditsInvalidateReview()
 {
  var email=$"audit-{Guid.NewGuid():N}@example.com";var other=$"regular-{Guid.NewGuid():N}@example.com";const string pass="AdminTestPassword1!";
  int id;DateTime updated;
  using(var scope=factory.Services.CreateScope()){
   var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
   db.Admins.AddRange(new Admin{Email=email,PasswordHash=BCrypt.Net.BCrypt.HashPassword(pass),IsSuperAdmin=true},new Admin{Email=other,PasswordHash=BCrypt.Net.BCrypt.HashPassword(pass),IsSuperAdmin=false});
   var item=new ClinicKnowledgeItem{Title="Demo",Category="booking",Content="Demo content",IsActive=true};db.ClinicKnowledgeItems.Add(item);await db.SaveChangesAsync();id=item.Id;updated=item.UpdatedAt;
  }
  using var anon=factory.CreateClient();Assert.Equal(HttpStatusCode.Unauthorized,(await anon.GetAsync("/api/compliance-audit/events")).StatusCode);
  using var regular=factory.CreateClient();Assert.Equal(HttpStatusCode.OK,(await regular.PostAsJsonAsync("/api/auth/admin/login",new LoginRequest{Email=other,Password=pass})).StatusCode);
  Assert.Equal(HttpStatusCode.Forbidden,(await regular.GetAsync("/api/compliance-audit/events")).StatusCode);
  Assert.Equal(HttpStatusCode.Forbidden,(await regular.PostAsJsonAsync($"/api/compliance-audit/knowledge/{id}/review",new{updatedAt=updated,confirmReviewed=true})).StatusCode);
  using var admin=factory.CreateClient();Assert.Equal(HttpStatusCode.OK,(await admin.PostAsJsonAsync("/api/auth/admin/login",new LoginRequest{Email=email,Password=pass})).StatusCode);
  Assert.Equal(HttpStatusCode.Conflict,(await admin.PostAsJsonAsync($"/api/compliance-audit/knowledge/{id}/review",new{updatedAt=updated.AddDays(-1),confirmReviewed=true})).StatusCode);
  Assert.Equal(HttpStatusCode.NoContent,(await admin.PostAsJsonAsync($"/api/compliance-audit/knowledge/{id}/review",new{updatedAt=updated,confirmReviewed=true})).StatusCode);
  Assert.Equal(HttpStatusCode.OK,(await regular.PutAsJsonAsync($"/api/clinic-knowledge/{id}",new{title="Changed",category="booking",content="New content",isActive=true})).StatusCode);
  using(var scope=factory.Services.CreateScope()){var db=scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();var item=await db.ClinicKnowledgeItems.FindAsync(id);Assert.Null(item!.ReviewedAt);Assert.Null(item.ReviewedByAdminId);}
  var events=await admin.GetFromJsonAsync<JsonElement>("/api/compliance-audit/events");Assert.Contains(events.EnumerateArray(),e=>e.GetProperty("action").GetString()=="knowledge.review"&&e.GetProperty("targetId").GetInt32()==id);
  Assert.Contains(events.EnumerateArray(),e=>e.GetProperty("action").GetString()=="knowledge.update"&&e.GetProperty("targetId").GetInt32()==id);
  Assert.DoesNotContain("New content",events.ToString());Assert.DoesNotContain(pass,events.ToString());
 }
}
