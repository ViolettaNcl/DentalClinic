using DentalClinic.Models;
namespace DentalClinic.Services;
public static class KnowledgeReviewPolicy
{
 public static IQueryable<ClinicKnowledgeItem> Eligible(IQueryable<ClinicKnowledgeItem> items,IConfiguration config)
 {
  var active=items.Where(k=>k.IsActive);
  return config.GetValue<bool>("Compliance:RequireReviewedDentaKnowledge")
      ?active.Where(k=>k.ReviewedAt.HasValue && k.ReviewedByAdminId.HasValue && k.ReviewedAt.Value>=k.UpdatedAt)
      :active;
 }
 public static void Invalidate(ClinicKnowledgeItem item)
 {item.ReviewedAt=null;item.ReviewedByAdminId=null;}
}
