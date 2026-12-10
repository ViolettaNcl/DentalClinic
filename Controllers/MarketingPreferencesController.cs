using System.Security.Claims;
using DentalClinic.Data;
using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Controllers;

[ApiController, Route("api/marketing-preferences"), Authorize(Roles="Patient"),
 ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class MarketingPreferencesController(ApplicationDbContext db,IConfiguration config) : ControllerBase
{
    public sealed record Change(bool? Allowed,string? Version);
    private int Actor => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        if (!await db.Patients.AnyAsync(p=>p.Id==Actor,ct)) return Unauthorized();
        return Ok(await MarketingPreferencePolicy.ReadAsync(db,config,Actor,ct));
    }
    [HttpGet("history")]
    public async Task<IActionResult> History(CancellationToken ct)
        => Ok(await db.MarketingPreferenceEvents.AsNoTracking().Where(e=>e.PatientId==Actor)
            .OrderByDescending(e=>e.Id).Take(100).Select(e=>new {e.Id,e.Allowed,e.Version,e.CreatedAt}).ToListAsync(ct));

    [HttpPost,EnableRateLimiting("auth")]
    public async Task<IActionResult> Set([FromBody] Change change,CancellationToken ct)
    {
        if (!await db.Patients.AnyAsync(p=>p.Id==Actor,ct)) return Unauthorized();
        if (change.Allowed is null) return BadRequest(new {message="An explicit choice is required."});
        var state=await MarketingPreferencePolicy.ReadAsync(db,config,Actor,ct);
        if (change.Allowed.Value && (!state.OptInAvailable || change.Version!=MarketingPreferencePolicy.Version))
            return Conflict(new {message="Marketing opt-in is unavailable or the notice version changed."});
        db.MarketingPreferenceEvents.Add(new MarketingPreferenceEvent {PatientId=Actor,Allowed=change.Allowed.Value,Version=MarketingPreferencePolicy.Version});
        await db.SaveChangesAsync(ct);
        return Ok(await MarketingPreferencePolicy.ReadAsync(db,config,Actor,ct));
    }
}
