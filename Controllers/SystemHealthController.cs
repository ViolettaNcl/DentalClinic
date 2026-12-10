using System.Security.Claims;
using System.Diagnostics;
using DentalClinic.Data;
using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Controllers;

[ApiController,Route("api/system-health"),Authorize(Roles="Admin"),ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class SystemHealthController(ApplicationDbContext db,AdminAccessService access,IConfiguration config,ClinicClock clock):ControllerBase
{
 [HttpGet,EnableRateLimiting("auth")]
 public async Task<IActionResult> Get(CancellationToken ct)
 {
  if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var actor)||!await access.IsSuperAdminAsync(actor,ct))return Forbid();
  var watch=Stopwatch.StartNew();
  var now=DateTime.UtcNow;
  var signals=await new SystemIntegrityService(db,config,clock).ReadAsync(now,ct);
  var summary=new {
   patients=await db.Patients.CountAsync(ct),activeDoctors=await db.Doctors.CountAsync(d=>d.IsActive,ct),
   pendingAppointments=await db.AppointmentRequests.CountAsync(a=>a.Status=="pending",ct),
   pendingReviews=await db.Reviews.CountAsync(r=>r.Status=="pending",ct),
   openPrivacyRequests=await db.PrivacyRequests.CountAsync(r=>r.ClosedAt==null,ct),
   auditEvents=await db.AdminAuditEvents.CountAsync(ct)
  };
  return Ok(new {generatedAt=now,queryElapsedMs=watch.ElapsedMilliseconds,databaseReadSucceeded=true,
   readOnly=true,commercialClearance=false,summary,signals,
   settings=new {cleanupEnabled=config.GetValue<bool>("BackgroundJobs:CleanupEnabled"),
    hostedServicesSetting=config.GetValue<bool?>("BackgroundJobs:EnableHostedServices"),
    requireReviewedKnowledge=config.GetValue<bool>("Compliance:RequireReviewedDentaKnowledge")},
   jobExecutionVerified=false,automaticRepair=false});
 }
}
