using System.ComponentModel.DataAnnotations;
namespace DentalClinic.Models;
public sealed class AdminAuditEvent
{
 public long Id {get;set;}
 public int ActorAdminId {get;set;}
 [Required,StringLength(48)] public string Action {get;set;} = "";
 [Required,StringLength(24)] public string TargetType {get;set;} = "";
 public int TargetId {get;set;}
 [StringLength(24)] public string? Outcome {get;set;}
 public DateTime CreatedAt {get;set;}=DateTime.UtcNow;
}
