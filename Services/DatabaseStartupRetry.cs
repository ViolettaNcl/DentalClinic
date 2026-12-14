using Microsoft.Data.SqlClient;
using System.ComponentModel;
using System.Net.Sockets;

namespace DentalClinic.Services;

/// <summary>Retry only a read-only SQL login probe, never a migration or seed transaction.</summary>
public static class DatabaseStartupRetry
{
    private static readonly HashSet<int> TransportNumbers =
        [-2, 20, 53, 64, 233, 258, 10051, 10053, 10054, 10060, 10061, 11001, 11002, 40197, 40501, 40613];

    public static bool IsRetryable(Exception exception)
    {
        // Explicit authentication/certificate failures must not be hidden by
        // a generic timeout message. No exception-message matching.
        if (exception is SqlException sql)
        {
            if (sql.Errors.Cast<SqlError>().Any(e => e.Number is 18456 or 18452 or 4060))
                return false;
            if (sql.Errors.Cast<SqlError>().Any(e => TransportNumbers.Contains(e.Number)))
                return true;
        }

        for (Exception? current = exception; current != null; current = current.InnerException)
        {
            if (current is TimeoutException) return true;
            if (current is SocketException socket && TransportNumbers.Contains((int)socket.SocketErrorCode))
                return true;
            if (current is Win32Exception native && TransportNumbers.Contains(native.NativeErrorCode))
                return true;
        }
        return false;
    }

    public static async Task ProbeAsync(string connectionString, CancellationToken token)
    {
        var settings = new SqlConnectionStringBuilder(connectionString)
        {
            ConnectRetryCount = 0,
            ConnectTimeout = 10,
            Pooling = false
        };
        await using var connection = new SqlConnection(settings.ConnectionString);
        try
        {
            await connection.OpenAsync(token);
        }
        catch (SqlException error) when (error.Errors.Cast<SqlError>().Any(e => e.Number == 4060))
        {
            // A new database may not yet exist. Let EF's normal migration
            // logic decide whether it can create/open it. Do not retry login,
            // alter permissions, or replace the configured database.
        }
    }

    public static async Task WaitAsync(
        Func<CancellationToken, Task> probe,
        ILogger logger,
        CancellationToken token = default,
        Func<TimeSpan, CancellationToken, Task>? delay = null)
    {
        ArgumentNullException.ThrowIfNull(probe);
        delay ??= (duration, cancellationToken) => Task.Delay(duration, cancellationToken);

        for (var attempt = 1; attempt <= 4; attempt++)
        {
            token.ThrowIfCancellationRequested();
            using var timeout = CancellationTokenSource.CreateLinkedTokenSource(token);
            timeout.CancelAfter(TimeSpan.FromSeconds(10));
            try
            {
                await probe(timeout.Token);
                logger.LogInformation("DentalClinic startup phase=sql-probe-ready attempt={Attempt}", attempt);
                return;
            }
            catch (Exception error) when (!token.IsCancellationRequested &&
                (IsRetryable(error) || (error is OperationCanceledException && timeout.IsCancellationRequested)))
            {
                logger.LogWarning("DentalClinic startup phase=sql-probe-retry attempt={Attempt} sqlNumber={SqlNumber}",
                    attempt, (error as SqlException)?.Number);
                if (attempt == 4)
                    throw new TimeoutException("SQL startup connectivity probe exhausted its retry budget.");
            }

            // 3, 6, 12 seconds; at most 61 seconds including login budgets.
            await delay(TimeSpan.FromSeconds(3 * (1 << (attempt - 1))), token);
        }
    }
}
