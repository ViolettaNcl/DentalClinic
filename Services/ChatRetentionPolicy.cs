using DentalClinic.Data;
using DentalClinic.Models;
namespace DentalClinic.Services;

public sealed record ChatRetentionWindow(DateTime Now,int MessageDays,int IpHours)
{
    public DateTime MessageCutoff => Now.AddDays(-MessageDays);
    public DateTime IpCutoff => Now.AddHours(-IpHours);
}
public static class ChatRetentionPolicy
{
    public static ChatRetentionWindow Window(IConfiguration config,DateTime now)
        => new(now,Math.Clamp(config.GetValue<int?>("Chat:MessageRetentionDays")??30,1,365),
            Math.Clamp(config.GetValue<int?>("Chat:IpRetentionHours")??24,1,168));

    // Temporary, narrowly scoped preservation of account-linked conversation text
    // while a relevant request is pending. This is not a general legal-hold system.
    public static IQueryable<ChatMessageLog> ProtectedMessages(ApplicationDbContext db,DateTime cutoff)
        => db.ChatMessageLogs.Where(m=>m.CreatedAt<cutoff && m.PatientId.HasValue &&
            db.PrivacyRequests.Any(r=>r.PatientId==m.PatientId.Value && r.ClosedAt==null &&
                (r.Kind=="access" || r.Kind=="restriction" || r.Kind=="deletion" || r.Kind=="correction")));
    public static IQueryable<ChatMessageLog> DeletableMessages(ApplicationDbContext db,DateTime cutoff)
        => db.ChatMessageLogs.Where(m=>m.CreatedAt<cutoff && (!m.PatientId.HasValue ||
            !db.PrivacyRequests.Any(r=>r.PatientId==m.PatientId.Value && r.ClosedAt==null &&
                (r.Kind=="access" || r.Kind=="restriction" || r.Kind=="deletion" || r.Kind=="correction"))));
    // Network pseudonyms remain subject to the existing, shorter minimization window.
    public static IQueryable<ChatMessageLog> ExpiredPseudonyms(ApplicationDbContext db,DateTime cutoff)
        => db.ChatMessageLogs.Where(m=>m.CreatedAt<cutoff && m.ClientIp!=null);
}
