using DentalClinic.Data;
using DentalClinic.Models;
namespace DentalClinic.Services;
// Only fixed action codes and identifiers. Never store request bodies, passwords or clinical notes.
public static class AdminAudit
{
 public static void Record(ApplicationDbContext db,int actor,string action,string target,int id,string? outcome=null)
 => db.AdminAuditEvents.Add(new AdminAuditEvent{ActorAdminId=actor,Action=action,TargetType=target,TargetId=id,Outcome=outcome});
}
