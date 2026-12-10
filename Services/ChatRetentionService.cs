using DentalClinic.Data;
using Microsoft.EntityFrameworkCore;

namespace DentalClinic.Services;

public sealed class ChatRetentionService
{
    private readonly ApplicationDbContext _db;
    private readonly IConfiguration _configuration;

    public ChatRetentionService(ApplicationDbContext db, IConfiguration configuration)
    {
        _db = db;
        _configuration = configuration;
    }

    public async Task<ChatRetentionResult> CleanupAsync(CancellationToken cancellationToken = default)
    {
        var window = ChatRetentionPolicy.Window(_configuration,DateTime.UtcNow);
        var ipHours=window.IpHours;
        var messageDays=window.MessageDays;
        var protectedCount=await ChatRetentionPolicy.ProtectedMessages(_db,window.MessageCutoff).CountAsync(cancellationToken);
        int ipsCleared;
        int messagesDeleted;

        if (_db.Database.IsRelational())
        {
            ipsCleared = await ChatRetentionPolicy.ExpiredPseudonyms(_db,window.IpCutoff)
                .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.ClientIp, (string?)null), cancellationToken);

            messagesDeleted = await ChatRetentionPolicy.DeletableMessages(_db,window.MessageCutoff)
                .ExecuteDeleteAsync(cancellationToken);
        }
        else
        {
            var oldIpRows = await ChatRetentionPolicy.ExpiredPseudonyms(_db,window.IpCutoff)
                .ToListAsync(cancellationToken);
            foreach (var row in oldIpRows) row.ClientIp = null;
            ipsCleared = oldIpRows.Count;

            var oldMessages = await ChatRetentionPolicy.DeletableMessages(_db,window.MessageCutoff)
                .ToListAsync(cancellationToken);
            _db.ChatMessageLogs.RemoveRange(oldMessages);
            messagesDeleted = oldMessages.Count;
            await _db.SaveChangesAsync(cancellationToken);
        }

        return new ChatRetentionResult(ipsCleared, messagesDeleted, ipHours, messageDays) { MessagesProtectedByPendingRequests=protectedCount };
    }
}

public sealed record ChatRetentionResult(
    int IpPseudonymsCleared,
    int MessagesDeleted,
    int IpRetentionHours,
    int MessageRetentionDays)
{
    public int MessagesProtectedByPendingRequests { get; init; }
}
