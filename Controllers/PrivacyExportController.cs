using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using DentalClinic.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace DentalClinic.Controllers;

[ApiController, Route("api/privacy-export"), Authorize(Roles = "Patient"),
 ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class PrivacyExportController(ApplicationDbContext db) : ControllerBase
{
    private const int Limit = 500;
    public sealed record ExportRequest([Required, StringLength(256)] string Password);

    // Explicit, password-confirmed, bounded export of account-linked records only.
    // Never serialize EF entities, credential hashes, tokens or other patients' data.
    [HttpPost, EnableRateLimiting("auth")]
    public async Task<IActionResult> Export([FromBody] ExportRequest request, CancellationToken ct)
    {
        if (!int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var actor))
            return Unauthorized();
        var patient = await db.Patients.AsNoTracking().Where(p => p.Id == actor)
            .Select(p => new { p.Id, p.PasswordHash, p.FirstName, p.Email, p.Phone,
                p.CreatedAt, p.LegalVersion, p.LegalAcceptedAt, p.AdultConfirmed }).SingleOrDefaultAsync(ct);
        if (patient == null) return Unauthorized();
        if (string.IsNullOrEmpty(request.Password) || !BCrypt.Net.BCrypt.Verify(request.Password, patient.PasswordHash))
            return StatusCode(403, new { message = "Password confirmation failed." });
        var appointments = await db.AppointmentRequests.AsNoTracking().Where(x => x.PatientId == actor)
            .OrderBy(x => x.Id).Take(Limit + 1)
            .Select(x => new { x.Id, x.FirstName, x.Phone, x.AppointmentDate, x.Comment, x.Status, x.CreatedAt, x.DoctorId }).ToListAsync(ct);
        var reviews = await db.Reviews.AsNoTracking().Where(x => x.PatientId == actor)
            .OrderBy(x => x.Id).Take(Limit + 1)
            .Select(x => new { x.Id, x.Rating, x.Text, x.Status, x.RejectionReason, x.CreatedAt, x.ModeratedAt }).ToListAsync(ct);
        var requests = await db.PrivacyRequests.AsNoTracking().Where(x => x.PatientId == actor)
            .OrderBy(x => x.Id).Take(Limit + 1)
            .Select(x => new { x.Id, x.Kind, x.CreatedAt, x.ClosedAt, x.Resolution }).ToListAsync(ct);
        var notifications = await db.Notifications.AsNoTracking().Where(x => x.PatientId == actor)
            .OrderBy(x => x.Id).Take(Limit + 1)
            .Select(x => new { x.Id, x.Type, x.Message, x.IsRead, x.CreatedAt }).ToListAsync(ct);
        var marketing = await db.MarketingPreferenceEvents.AsNoTracking().Where(x => x.PatientId == actor)
            .OrderBy(x => x.Id).Take(Limit + 1).Select(x => new { x.Id, x.Allowed, x.Version, x.CreatedAt }).ToListAsync(ct);
        return Ok(new {
            schemaVersion = 2, generatedAt = DateTime.UtcNow, scope = "account-linked-records",
            completeDataAccessResponse = false, maxRecordsPerCategory = Limit,
            excludedCategories = new[] { "avatar-bytes", "chat-history", "guest-records", "provider-records", "technical-logs", "backups" },
            profile = new { patient.Id, patient.FirstName, patient.Email, patient.Phone, patient.CreatedAt,
                patient.LegalVersion, patient.LegalAcceptedAt, patient.AdultConfirmed },
            appointments = appointments.Take(Limit),
            reviews = reviews.Take(Limit),
            privacyRequests = requests.Take(Limit),
            notifications = notifications.Take(Limit),
            marketingPreferences = marketing.Take(Limit),
            truncated = new { appointments = appointments.Count > Limit, reviews = reviews.Count > Limit,
                privacyRequests = requests.Count > Limit, notifications = notifications.Count > Limit, marketingPreferences = marketing.Count > Limit }
        });
    }
}
