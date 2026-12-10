using DentalClinic.Data;
using DentalClinic.Models;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Services;

public sealed record IntegritySignal(string Code,int Count,string Severity);
public sealed class SystemIntegrityService(ApplicationDbContext db,IConfiguration config,ClinicClock clock)
{
 // Read-only, aggregate checks. Never return personal identifiers or silently repair rows.
 public async Task<IReadOnlyList<IntegritySignal>> ReadAsync(DateTime utcNow,CancellationToken ct)
 {
  var localNow=clock.Now;
  var pendingCutoff=utcNow.AddDays(-Math.Clamp(config.GetValue<int?>("BackgroundJobs:PendingRequestExpiryDays")??14,1,365));
  var open=db.AppointmentRequests.AsNoTracking().Where(a=>a.Status==AppointmentStatuses.Pending||a.Status==AppointmentStatuses.Confirmed);
  var signals=new List<IntegritySignal>();
  signals.Add(new("orphanAppointments",await db.AppointmentRequests.CountAsync(a=>a.PatientId.HasValue&&!db.Patients.Any(p=>p.Id==a.PatientId.Value),ct),"critical"));
  signals.Add(new("orphanReviews",await db.Reviews.CountAsync(a=>!db.Patients.Any(p=>p.Id==a.PatientId),ct),"critical"));
  signals.Add(new("orphanNotifications",await db.Notifications.CountAsync(a=>!db.Patients.Any(p=>p.Id==a.PatientId),ct),"critical"));
  signals.Add(new("orphanPrivacyRequests",await db.PrivacyRequests.CountAsync(a=>!db.Patients.Any(p=>p.Id==a.PatientId),ct),"review"));
  signals.Add(new("orphanMarketingEvents",await db.MarketingPreferenceEvents.CountAsync(a=>!db.Patients.Any(p=>p.Id==a.PatientId),ct),"review"));
  signals.Add(new("invalidReviewRatings",await db.Reviews.CountAsync(r=>r.Rating<1||r.Rating>5,ct),"critical"));
  signals.Add(new("invalidPrices",await db.Services.CountAsync(r=>r.PriceFrom<0||(r.PriceTo.HasValue&&r.PriceTo.Value<r.PriceFrom),ct),"critical"));
  signals.Add(new("unknownAppointmentStatus",await db.AppointmentRequests.CountAsync(a=>a.Status!=AppointmentStatuses.Pending&&a.Status!=AppointmentStatuses.Confirmed&&a.Status!=AppointmentStatuses.Completed&&a.Status!=AppointmentStatuses.Cancelled,ct),"critical"));
  signals.Add(new("openMissingDoctor",await open.CountAsync(a=>a.DoctorId.HasValue&&!db.Doctors.Any(d=>d.Id==a.DoctorId.Value),ct),"critical"));
  signals.Add(new("openInactiveDoctor",await open.CountAsync(a=>a.DoctorId.HasValue&&db.Doctors.Any(d=>d.Id==a.DoctorId.Value&&!d.IsActive),ct),"review"));
  signals.Add(new("duplicateExactSlots",await open.Where(a=>a.DoctorId.HasValue&&a.AppointmentDate.HasValue).CountAsync(a=>open.Any(b=>b.Id<a.Id&&b.DoctorId==a.DoctorId&&b.AppointmentDate==a.AppointmentDate),ct),"critical"));
  signals.Add(new("stalePending",await open.CountAsync(a=>a.Status==AppointmentStatuses.Pending&&a.CreatedAt<pendingCutoff,ct),"review"));
  signals.Add(new("pastConfirmed",await open.CountAsync(a=>a.Status==AppointmentStatuses.Confirmed&&a.AppointmentDate.HasValue&&a.AppointmentDate.Value<localNow,ct),"review"));
  signals.Add(new("unreviewedKnowledge",await db.ClinicKnowledgeItems.CountAsync(k=>k.IsActive&&(!k.ReviewedAt.HasValue||!k.ReviewedByAdminId.HasValue||k.ReviewedAt.Value<k.UpdatedAt),ct),"review"));
  return signals;
 }
}
