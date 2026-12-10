using System.Security.Claims;
using DentalClinic.Data;
using DentalClinic.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
namespace DentalClinic.Controllers;

[ApiController,Route("api/compliance-audit"),Authorize(Roles="Admin"),ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
public sealed class ComplianceAuditController(ApplicationDbContext db,AdminAccessService access,IConfiguration config):ControllerBase
{
 private int Actor=>int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier),out var id)?id:0;
 [HttpGet("events")]
 public async Task<IActionResult> Events([FromQuery] long? beforeId=null,CancellationToken ct=default)
 {
  if(!await access.IsSuperAdminAsync(Actor,ct))return Forbid();
  if(beforeId.HasValue&&beforeId<=0)return BadRequest();
  var q=db.AdminAuditEvents.AsNoTracking();
  if(beforeId.HasValue)q=q.Where(x=>x.Id<beforeId.Value);
  return Ok(await q.OrderByDescending(x=>x.Id).Take(100).Select(x=>new{x.Id,x.ActorAdminId,x.Action,x.TargetType,x.TargetId,x.Outcome,x.CreatedAt}).ToListAsync(ct));
 }
 [HttpGet("knowledge")]
 public async Task<IActionResult> Knowledge([FromQuery]int afterId=0,CancellationToken ct=default)
 {
  if(!await access.IsSuperAdminAsync(Actor,ct))return Forbid();
  if(afterId<0)return BadRequest();
  var items=await db.ClinicKnowledgeItems.AsNoTracking().Where(x=>x.Id>afterId).OrderBy(x=>x.Id).Take(100)
  .Select(x=>new{x.Id,x.Title,x.Category,x.Content,x.IsActive,x.UpdatedAt,x.ReviewedAt,x.ReviewedByAdminId}).ToListAsync(ct);
  return Ok(new{strict=config.GetValue<bool>("Compliance:RequireReviewedDentaKnowledge"),items});
 }
 public sealed record ReviewRequest(DateTime UpdatedAt,bool ConfirmReviewed);
 [HttpPost("knowledge/{id:int}/review"),EnableRateLimiting("auth")]
 public async Task<IActionResult> Review(int id,[FromBody]ReviewRequest request,CancellationToken ct)
 {
  if(!await access.IsSuperAdminAsync(Actor,ct))return Forbid();
  if(!request.ConfirmReviewed)return BadRequest();
  var row=await db.ClinicKnowledgeItems.SingleOrDefaultAsync(x=>x.Id==id,ct);
  if(row==null)return NotFound();
  if(!row.IsActive||row.UpdatedAt!=request.UpdatedAt)return Conflict();
  // Review marker is not a clinical license, only a human content acknowledgment.
  row.ReviewedAt=DateTime.UtcNow;row.ReviewedByAdminId=Actor;
  AdminAudit.Record(db,Actor,"knowledge.review","knowledge",row.Id);
  try{await db.SaveChangesAsync(ct);}catch(DbUpdateConcurrencyException){return Conflict();}
  return NoContent();
 }
}
