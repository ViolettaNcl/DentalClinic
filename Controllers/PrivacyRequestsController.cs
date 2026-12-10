using System.Security.Claims;
using DentalClinic.Data;
using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Controllers;
[ApiController, Route("api/privacy-requests"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
public sealed class PrivacyRequestsController(ApplicationDbContext db, AdminAccessService access) : ControllerBase
{
    private static readonly HashSet<string> Kinds = new(StringComparer.Ordinal)
        { "access", "correction", "deletion", "restriction", "withdrawal", "marketing-opt-out" };
    private static readonly HashSet<string> Resolutions = new(StringComparer.Ordinal)
        { "fulfilled", "denied", "withdrawn" };
    public sealed record CreateRequest(string? Kind);
    public sealed record CloseRequest(string? Resolution, bool ConfirmExternalReview);
    private int Actor => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpGet("mine"), Authorize(Roles = "Patient")]
    public async Task<IActionResult> Mine(CancellationToken ct)
        => Ok(await db.PrivacyRequests.AsNoTracking().Where(r => r.PatientId == Actor)
            .OrderByDescending(r => r.CreatedAt).ThenByDescending(r => r.Id).Take(100)
            .Select(r => new { r.Id, r.Kind, r.CreatedAt, r.ClosedAt, r.Resolution }).ToListAsync(ct));
    [HttpPost, Authorize(Roles = "Patient"), EnableRateLimiting("auth")]
    public async Task<IActionResult> Create([FromBody] CreateRequest request, CancellationToken ct)
    {
        if (request.Kind is null || !Kinds.Contains(request.Kind)) return BadRequest(new { message = "Invalid request type." });
        if (!await db.Patients.AnyAsync(p => p.Id == Actor, ct)) return Unauthorized();
        var existing = await db.PrivacyRequests.AsNoTracking()
            .FirstOrDefaultAsync(r => r.PatientId == Actor && r.Kind == request.Kind && r.ClosedAt == null, ct);
        if (existing != null) return Ok(Receipt(existing));
        var row = new PrivacyRequest { PatientId = Actor, Kind = request.Kind };
        db.PrivacyRequests.Add(row);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateException)
        {
            db.Entry(row).State = EntityState.Detached;
            existing = await db.PrivacyRequests.AsNoTracking()
                .FirstOrDefaultAsync(r => r.PatientId == Actor && r.Kind == request.Kind && r.ClosedAt == null, ct);
            if (existing == null) throw;
            return Ok(Receipt(existing));
        }
        return Ok(Receipt(row));
    }
    // Withdrawing a pending administrative request does not restore marketing
    // consent or cancel a restriction/consent withdrawal instruction.
    [HttpPost("{id:int}/withdraw"), Authorize(Roles = "Patient"), EnableRateLimiting("auth")]
    public async Task<IActionResult> Withdraw(int id, CancellationToken ct)
    {
        var row = await db.PrivacyRequests.SingleOrDefaultAsync(r => r.Id == id && r.PatientId == Actor, ct);
        if (row == null) return NotFound();
        if (row.ClosedAt != null || row.Kind is not ("access" or "correction" or "deletion"))
            return Conflict(new { message = "Request cannot be withdrawn." });
        row.ClosedAt = DateTime.UtcNow;
        row.Resolution = "withdrawn";
        row.ClosedByAdminId = null;
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(new { message = "Request already updated." }); }
        return NoContent();
    }
    [HttpGet("admin"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Queue([FromQuery] int offset = 0, CancellationToken ct = default)
    {
        if (!await access.IsSuperAdminAsync(Actor, ct)) return Forbid();
        if (offset < 0 || offset > 100000) return BadRequest();
        return Ok(await db.PrivacyRequests.AsNoTracking().OrderBy(r => r.ClosedAt != null)
            .ThenBy(r => r.CreatedAt).ThenBy(r => r.Id).Skip(offset).Take(100)
            .Select(r => new { r.Id, r.PatientId, r.Kind, r.CreatedAt, r.ClosedAt, r.Resolution }).ToListAsync(ct));
    }
    [HttpPost("admin/{id:int}/close"), Authorize(Roles = "Admin")]
    public async Task<IActionResult> Close(int id, [FromBody] CloseRequest request, CancellationToken ct)
    {
        if (!await access.IsSuperAdminAsync(Actor, ct)) return Forbid();
        if (!request.ConfirmExternalReview || request.Resolution is null || !Resolutions.Contains(request.Resolution))
            return BadRequest(new { message = "Confirm identity, retention review and actual external resolution first." });
        var row = await db.PrivacyRequests.SingleOrDefaultAsync(r => r.Id == id, ct);
        if (row == null) return NotFound();
        if (row.ClosedAt != null) return Conflict(new { message = "Request already closed." });
        row.ClosedAt = DateTime.UtcNow; row.ClosedByAdminId = Actor; row.Resolution = request.Resolution;
        AdminAudit.Record(db,Actor,"privacy.close","privacy-request",row.Id,row.Resolution);
        try { await db.SaveChangesAsync(ct); }
        catch (DbUpdateConcurrencyException) { return Conflict(new { message = "Request already updated." }); }
        return NoContent();
    }
    private static object Receipt(PrivacyRequest row) => new { row.Id, row.Kind, row.CreatedAt, status = "pending" };
}
