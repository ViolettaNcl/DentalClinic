using DentalClinic.Data;
using DentalClinic.Hubs;
using DentalClinic.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace DentalClinic.Services;

public class NotificationService
{
    private readonly ApplicationDbContext _db;
    private readonly IHubContext<NotificationHub> _hub;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        ApplicationDbContext db,
        IHubContext<NotificationHub> hub,
        ILogger<NotificationService> logger)
    {
        _db = db;
        _hub = hub;
        _logger = logger;
    }

    public async Task NotifyAsync(
        int patientId,
        string type,
        string message,
        int? relatedId = null,
        CancellationToken cancellationToken = default)
    {
        var notification = await PersistPatientNotificationAsync(
            patientId,
            type,
            message,
            relatedId,
            cancellationToken);
        await DeliverPersistedPatientRealtimeBestEffortAsync(notification, cancellationToken);
    }

    /// <summary>
    /// Persists a durable patient notification without emitting realtime delivery.
    /// Transactional callers can save this inside their database transaction, commit
    /// the primary state, and only then publish the already-persisted notification.
    /// </summary>
    public async Task<Notification> PersistPatientNotificationAsync(
        int patientId,
        string type,
        string message,
        int? relatedId = null,
        CancellationToken cancellationToken = default)
    {
        var notification = CreateNotification(patientId, type, message, relatedId, idempotencyKey: null);
        _db.Notifications.Add(notification);
        await _db.SaveChangesAsync(cancellationToken);
        return notification;
    }

    /// <summary>
    /// Best-effort realtime delivery for a notification whose durable database state
    /// has already been persisted (and, for transactional callers, committed).
    /// </summary>
    public Task DeliverPersistedPatientRealtimeBestEffortAsync(
        Notification notification,
        CancellationToken cancellationToken = default)
        => DeliverPatientRealtimeBestEffortAsync(notification, cancellationToken);

    /// <summary>
    /// Attempts to persist a non-critical durable notification without converting an
    /// already-committed primary operation into an HTTP failure. Domain/programming
    /// errors still throw; only persistence failure is downgraded to a logged false.
    /// Use this only after the primary transaction has already committed.
    /// </summary>
    public async Task<bool> TryNotifyOptionalAsync(
        int patientId,
        string type,
        string message,
        int? relatedId = null,
        CancellationToken cancellationToken = default)
    {
        // Keep domain validation outside the persistence try/catch so unknown types
        // remain programming errors and are never silently swallowed.
        var notification = CreateNotification(patientId, type, message, relatedId, idempotencyKey: null);
        _db.Notifications.Add(notification);

        try
        {
            await _db.SaveChangesAsync(cancellationToken);
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
            _db.Entry(notification).State = EntityState.Detached;
            throw;
        }
        catch (DbUpdateException ex)
        {
            _db.Entry(notification).State = EntityState.Detached;
            _logger.LogWarning(
                ex,
                "Optional durable notification persistence failed for patient {PatientId}, type {Type}, related id {RelatedId}",
                patientId,
                type,
                relatedId);
            return false;
        }

        await DeliverPatientRealtimeBestEffortAsync(notification, cancellationToken);
        return true;
    }

    /// <summary>
    /// Persist an identified notification at most once across multiple app instances.
    /// The preliminary lookup keeps routine repeated maintenance runs cheap; the
    /// database unique filtered index is the actual cross-instance race guarantee.
    /// Returns true only when this call created the durable notification.
    /// </summary>
    public async Task<bool> NotifyOnceAsync(
        int patientId,
        string type,
        string message,
        int? relatedId,
        string idempotencyKey,
        CancellationToken cancellationToken = default)
    {
        idempotencyKey = idempotencyKey?.Trim() ?? string.Empty;
        if (idempotencyKey.Length == 0 || idempotencyKey.Length > 120)
            throw new ArgumentOutOfRangeException(nameof(idempotencyKey), "Idempotency key must contain 1–120 characters.");

        if (await _db.Notifications
            .AsNoTracking()
            .AnyAsync(n => n.IdempotencyKey == idempotencyKey, cancellationToken))
        {
            // Maintenance callers can set durable state (notably ReminderSent)
            // immediately before calling us. Even when the notification already
            // exists, persist that tracked state so this worker does not select the
            // same appointment again on its next pass.
            if (_db.ChangeTracker.HasChanges())
                await _db.SaveChangesAsync(cancellationToken);
            return false;
        }

        var notification = CreateNotification(patientId, type, message, relatedId, idempotencyKey);
        _db.Notifications.Add(notification);

        try
        {
            // SaveChanges may also persist tracked maintenance state such as
            // AppointmentRequest.ReminderSent, keeping the winning path consistent.
            await _db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException)
        {
            // Another instance may have inserted the same key after our initial
            // lookup. Detach only our losing notification, confirm that exact key
            // now exists, then persist any other tracked state (e.g. ReminderSent).
            _db.Entry(notification).State = EntityState.Detached;

            var wonElsewhere = await _db.Notifications
                .AsNoTracking()
                .AnyAsync(n => n.IdempotencyKey == idempotencyKey, cancellationToken);

            if (!wonElsewhere)
                throw;

            if (_db.ChangeTracker.HasChanges())
                await _db.SaveChangesAsync(cancellationToken);
            _logger.LogInformation(
                "Skipped duplicate durable notification with idempotency key {IdempotencyKey}",
                idempotencyKey);
            return false;
        }

        await DeliverPatientRealtimeBestEffortAsync(notification, cancellationToken);
        return true;
    }

    public sealed record BatchNotification(int PatientId,string Type,string Message,int RelatedId,string Key);

    // Batch the existence probe and durable writes. On a cross-instance unique
    // key collision the failed relational SaveChanges is rolled back; remove
    // the attempted inserts and retry only if a competing key is confirmed.
    public async Task<int> NotifyBatchOnceAsync(IReadOnlyCollection<BatchNotification> batch,CancellationToken ct)
    {
        if(batch.Count>100)throw new ArgumentOutOfRangeException(nameof(batch));
        if(batch.Any(x=>string.IsNullOrWhiteSpace(x.Key)||x.Key.Length>120))throw new ArgumentException("Invalid notification key");
        var pending=batch.DistinctBy(x=>x.Key).ToList();
        while(true)
        {
            var keys=pending.Select(x=>x.Key).ToArray();
            var existing=keys.Length==0?new List<string>():await _db.Notifications.AsNoTracking()
                .Where(n=>n.IdempotencyKey!=null&&keys.Contains(n.IdempotencyKey))
                .Select(n=>n.IdempotencyKey!).ToListAsync(ct);
            var known=existing.ToHashSet(StringComparer.Ordinal);
            pending.RemoveAll(x=>known.Contains(x.Key));
            var added=pending.Select(x=>CreateNotification(x.PatientId,x.Type,x.Message,x.RelatedId,x.Key)).ToList();
            _db.Notifications.AddRange(added);
            try
            {
                if(_db.ChangeTracker.HasChanges())await _db.SaveChangesAsync(ct);
            }
            catch(DbUpdateException)
            {
                foreach(var n in added)_db.Entry(n).State=EntityState.Detached;
                var attempted=added.Select(x=>x.IdempotencyKey!).ToArray();
                var collided=await _db.Notifications.AsNoTracking().Where(n=>n.IdempotencyKey!=null&&attempted.Contains(n.IdempotencyKey))
                    .Select(n=>n.IdempotencyKey!).ToListAsync(ct);
                if(collided.Count==0)throw;
                var collidedSet=collided.ToHashSet(StringComparer.Ordinal);
                pending.RemoveAll(x=>collidedSet.Contains(x.Key));
                continue;
            }
            foreach(var n in added)await DeliverPatientRealtimeBestEffortAsync(n,ct);
            return added.Count;
        }
    }

    /// <summary>
    /// Уведомление для всех подключённых администраторов (новая заявка, новый отзыв на
    /// модерацию и т.п.) — не сохраняется в БД, только живой пуш в открытые вкладки админки.
    /// Это побочный realtime-канал: его отказ не должен отменять уже сохранённую заявку/отзыв.
    /// </summary>
    public async Task NotifyAdminsAsync(string type, string message, int? relatedId = null)
    {
        try
        {
            await _hub.Clients.Group("admins").SendAsync("ReceiveAdminNotification", new
            {
                type,
                message,
                relatedId,
                createdAt = DateTime.UtcNow
            });
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Realtime admin notification delivery failed for type {Type} and related id {RelatedId}",
                type,
                relatedId);
        }
    }

    private static Notification CreateNotification(
        int patientId,
        string type,
        string message,
        int? relatedId,
        string? idempotencyKey)
    {
        if (!NotificationTypes.IsSupported(type))
            throw new ArgumentOutOfRangeException(nameof(type), type, "Unsupported durable notification type.");

        if (message.Length > 550)
            message = message[..547] + "...";

        return new Notification
        {
            PatientId = patientId,
            Type = type,
            Message = message,
            RelatedId = relatedId,
            IdempotencyKey = idempotencyKey,
            CreatedAt = DateTime.UtcNow
        };
    }

    private async Task DeliverPatientRealtimeBestEffortAsync(
        Notification notification,
        CancellationToken cancellationToken = default)
    {
        try
        {
            await _hub.Clients.Group($"patient-{notification.PatientId}").SendAsync(
                "ReceiveNotification",
                new
                {
                    notification.Id,
                    notification.Type,
                    notification.Message,
                    notification.RelatedId,
                    notification.IsRead,
                    notification.CreatedAt
                },
                cancellationToken);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(
                ex,
                "Realtime delivery failed for persisted notification {NotificationId} to patient {PatientId}",
                notification.Id,
                notification.PatientId);
        }
    }
}
