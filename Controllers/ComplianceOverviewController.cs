using System.Security.Claims;
using DentalClinic.Data;
using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Controllers;

// Read-only operational signals, not legal clearance or a destructive retention job.
[ApiController, Route("api/compliance-overview"), Authorize(Roles="Admin"),
 ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class ComplianceOverviewController(ApplicationDbContext db,AdminAccessService access,IConfiguration config) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        if(!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var actor) || !await access.IsSuperAdminAsync(actor,ct))return Forbid();
        var now=DateTime.UtcNow;
        var days=Math.Clamp(config.GetValue<int?>("Chat:MessageRetentionDays")??30,1,365);
        var hours=Math.Clamp(config.GetValue<int?>("Chat:IpRetentionHours")??24,1,168);
        var cutoff=now.AddDays(-days);var ipCutoff=now.AddHours(-hours);
        var pending=await db.PrivacyRequests.CountAsync(x=>x.ClosedAt==null,ct);
        var oldest=await db.PrivacyRequests.Where(x=>x.ClosedAt==null).Select(x=>(DateTime?)x.CreatedAt).MinAsync(ct);
        var oldMessages=await db.ChatMessageLogs.CountAsync(x=>x.CreatedAt<cutoff,ct);
        var oldIps=await db.ChatMessageLogs.CountAsync(x=>x.CreatedAt<ipCutoff&&x.ClientIp!=null,ct);
        var missingRegistration=await db.Patients.CountAsync(x=>x.LegalVersion==null||x.LegalAcceptedAt==null||x.AdultConfirmed!=true,ct);
        var missingBooking=await db.AppointmentRequests.CountAsync(x=>x.LegalVersion==null||x.LegalAcceptedAt==null||x.AdultConfirmed!=true,ct);
        return Ok(new {generatedAt=now,commercialClearance=false,
            pendingRequests=pending,oldestPendingRequestAt=oldest,
            registrationRecordsWithoutAcknowledgment=missingRegistration,bookingRecordsWithoutAcknowledgment=missingBooking,
            requireRegistrationAcknowledgment=config.GetValue<bool>("Compliance:RequireRegistrationAcknowledgment"),
            requireBookingAcknowledgment=config.GetValue<bool>("Compliance:RequireBookingAcknowledgment"),
            requireCompletedVisitForPublicReviews=config.GetValue<bool>("Compliance:RequireCompletedVisitForPublicReviews"),
            marketingOptInEnabled=config.GetValue<bool>("Compliance:EnableMarketingOptIn"),
            chatRetention=new {messageRetentionDays=days,ipRetentionHours=hours,messagesPastConfiguredAge=oldMessages,ipPseudonymsPastConfiguredAge=oldIps},
            automaticMedicalDeletion=false});
    }
}
