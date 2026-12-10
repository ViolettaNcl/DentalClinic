using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.Extensions.Configuration;
using Xunit;
namespace DentalClinic.Tests.Unit;
public sealed class KnowledgeReviewPolicyTests
{
 [Fact]
 public void StrictModeRequiresCurrentActiveReviewedVersion()
 {
  var now=DateTime.UtcNow;
  var approved=new ClinicKnowledgeItem{Id=1,IsActive=true,UpdatedAt=now,ReviewedAt=now,ReviewedByAdminId=1};
  var unreviewed=new ClinicKnowledgeItem{Id=2,IsActive=true,UpdatedAt=now};
  var stale=new ClinicKnowledgeItem{Id=3,IsActive=true,UpdatedAt=now,ReviewedAt=now.AddDays(-1),ReviewedByAdminId=1};
  var inactive=new ClinicKnowledgeItem{Id=4,IsActive=false,UpdatedAt=now,ReviewedAt=now,ReviewedByAdminId=1};
  var source=new[]{approved,unreviewed,stale,inactive}.AsQueryable();
  var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{["Compliance:RequireReviewedDentaKnowledge"]="true"}).Build();
  Assert.Equal(1,KnowledgeReviewPolicy.Eligible(source,config).Single().Id);
  KnowledgeReviewPolicy.Invalidate(approved);
  Assert.Empty(KnowledgeReviewPolicy.Eligible(source,config));
  Assert.Equal(3,KnowledgeReviewPolicy.Eligible(source,new ConfigurationBuilder().Build()).Count());
 }
}
