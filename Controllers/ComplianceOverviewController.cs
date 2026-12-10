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
        var window=ChatRetentionPolicy.Window(config,now);
        var days=window.MessageDays;var hours=window.IpHours;
        var pending=await db.PrivacyRequests.CountAsync(x=>x.ClosedAt==null,ct);
        var oldest=await db.PrivacyRequests.Where(x=>x.ClosedAt==null).Select(x=>(DateTime?)x.CreatedAt).MinAsync(ct);
        var oldMessages=await ChatRetentionPolicy.DeletableMessages(db,window.MessageCutoff).CountAsync(ct);
        var oldIps=await ChatRetentionPolicy.ExpiredPseudonyms(db,window.IpCutoff).CountAsync(ct);
        var protectedMessages=await ChatRetentionPolicy.ProtectedMessages(db,window.MessageCutoff).CountAsync(ct);
        var missingRegistration=await db.Patients.CountAsync(x=>x.LegalVersion==null||x.LegalAcceptedAt==null||x.AdultConfirmed!=true,ct);
        var missingBooking=await db.AppointmentRequests.CountAsync(x=>x.LegalVersion==null||x.LegalAcceptedAt==null||x.AdultConfirmed!=true,ct);
        return Ok(new {generatedAt=now,commercialClearance=false,
            pendingRequests=pending,oldestPendingRequestAt=oldest,
            registrationRecordsWithoutAcknowledgment=missingRegistration,bookingRecordsWithoutAcknowledgment=missingBooking,
            requireRegistrationAcknowledgment=config.GetValue<bool>("Compliance:RequireRegistrationAcknowledgment"),
            requireBookingAcknowledgment=config.GetValue<bool>("Compliance:RequireBookingAcknowledgment"),
            requireCompletedVisitForPublicReviews=config.GetValue<bool>("Compliance:RequireCompletedVisitForPublicReviews"),
            marketingOptInEnabled=config.GetValue<bool>("Compliance:EnableMarketingOptIn"),
            chatRetention=new {messageRetentionDays=days,ipRetentionHours=hours,messagesPastConfiguredAge=oldMessages+protectedMessages,messagesEligibleForCleanup=oldMessages,messagesProtectedByPendingRequests=protectedMessages,ipPseudonymsPastConfiguredAge=oldIps},
            automaticMedicalDeletion=false});
    }
}
