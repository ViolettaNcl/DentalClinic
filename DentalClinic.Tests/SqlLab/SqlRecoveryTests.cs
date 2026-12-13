using DentalClinic.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Xunit;
using System.Diagnostics;

namespace DentalClinic.SqlLab;

public sealed class SqlRecoveryTests
{
    [Fact]
    public async Task Copy_only_checksum_backup_restores_to_new_database_and_preserves_snapshot()
    {
        var source = await SqlLabDatabase.OpenAsync();
        var target = source.CreateRestoreTarget();
        await using var db = source.CreateContext();
        await db.Database.MigrateAsync();
        var patient = new Patient { FirstName = "Synthetic backup fixture",
            Email = "restore@example.test", PasswordHash = "not-a-login-hash" };
        var doctor = new Doctor { FullName = "Synthetic recovery doctor", IsActive = true };
        var service = new Service { Category = "Synthetic recovery", Name = "Snapshot price",
            PriceFrom = 1234.56m, PriceTo = 2345.67m, PageUrl = "/pages/services/recovery-fixture.html",
            SortOrder = 1, IsActive = true };
        db.AddRange(patient, doctor, service);
        await db.SaveChangesAsync();
        var booking = new AppointmentRequest { PatientId = patient.Id, DoctorId = doctor.Id,
            FirstName = patient.FirstName, Phone = "+70000000000",
            AppointmentDate = new DateTime(2030, 1, 7, 10, 0, 0),
            Status = AppointmentStatuses.Pending };
        var notification = new Notification { PatientId = patient.Id, Type = "welcome",
            Message = "Synthetic snapshot", IdempotencyKey = "snapshot-key" };
        db.AddRange(booking, notification);
        await db.SaveChangesAsync();
        var history = (await db.Database.GetAppliedMigrationsAsync()).ToArray();

        // These identifiers originate exclusively from the marker-validated lab.
        // Parameterize the path and escape logical file names from SQL metadata.
        var backupPath = $"/var/opt/mssql/data/{source.DatabaseName}.bak";
        await using var master = source.OpenMasterConnection();
        await master.OpenAsync();
        var files = new List<(string Name, string Type)>();
        await using (var list = master.CreateCommand())
        {
            list.CommandText = "SELECT name, type_desc FROM sys.master_files WHERE database_id = DB_ID(@db) ORDER BY file_id";
            list.Parameters.AddWithValue("@db", source.DatabaseName);
            await using var reader = await list.ExecuteReaderAsync();
            while (await reader.ReadAsync()) files.Add((reader.GetString(0), reader.GetString(1)));
        }
        Assert.Equal(2, files.Count);
        Assert.Single(files.Where(f => f.Type == "ROWS"));
        Assert.Single(files.Where(f => f.Type == "LOG"));

        async Task Execute(string sql)
        {
            await using var cmd = master.CreateCommand();
            cmd.CommandTimeout = 90;
            cmd.CommandText = sql;
            cmd.Parameters.AddWithValue("@path", backupPath);
            await cmd.ExecuteNonQueryAsync();
        }
        static string Identifier(string name) => "[" + name.Replace("]", "]]") + "]";
        static string Literal(string value) => "N'" + value.Replace("'", "''") + "'";

        var elapsed = Stopwatch.StartNew();
        await Execute($"BACKUP DATABASE {Identifier(source.DatabaseName)} TO DISK = @path WITH COPY_ONLY, CHECKSUM, INIT;");
        var backupMs = elapsed.ElapsedMilliseconds;
        await Execute("RESTORE VERIFYONLY FROM DISK = @path WITH CHECKSUM;");
        // Simulate post-backup writes, not a production incident or data deletion.
        booking.Status = AppointmentStatuses.Cancelled;
        service.PriceFrom = 2000m;
        db.Patients.Add(new Patient { FirstName = "Post snapshot synthetic",
            Email = "after@example.test", PasswordHash = "not-a-login-hash" });
        await db.SaveChangesAsync();

        var moves = string.Join(", ", files.Select(f => "MOVE " + Literal(f.Name) + " TO " +
            Literal($"/var/opt/mssql/data/{target.DatabaseName}" + (f.Type == "LOG" ? ".ldf" : ".mdf"))));
        elapsed.Restart();
        await Execute($"RESTORE DATABASE {Identifier(target.DatabaseName)} FROM DISK = @path WITH CHECKSUM, RECOVERY, {moves};");
        var restoreMs = elapsed.ElapsedMilliseconds;

        await using var restored = target.CreateContext();
        Assert.Equal(history, (await restored.Database.GetAppliedMigrationsAsync()).ToArray());
        Assert.Empty(await restored.Database.GetPendingMigrationsAsync());
        var restoredPatient = await restored.Patients.AsNoTracking().SingleAsync();
        Assert.Equal(patient.Id, restoredPatient.Id);
        Assert.Equal(patient.Email, restoredPatient.Email);
        var restoredBooking = await restored.AppointmentRequests.AsNoTracking().SingleAsync();
        Assert.Equal(booking.Id, restoredBooking.Id);
        Assert.Equal(patient.Id, restoredBooking.PatientId);
        Assert.Equal(doctor.Id, restoredBooking.DoctorId);
        Assert.Equal(AppointmentStatuses.Pending, restoredBooking.Status);
        Assert.Equal(1234.56m, (await restored.Services.AsNoTracking().SingleAsync(x => x.Id == service.Id)).PriceFrom);
        Assert.Equal("snapshot-key", (await restored.Notifications.AsNoTracking().SingleAsync()).IdempotencyKey);
        Assert.Equal(2, await db.Patients.CountAsync());
        Assert.Equal(AppointmentStatuses.Cancelled, (await db.AppointmentRequests.AsNoTracking().SingleAsync()).Status);
        Assert.Equal(2000m, (await db.Services.AsNoTracking().SingleAsync(x => x.Id == service.Id)).PriceFrom);

        // Verify restored schema constraints with a fresh write, not just row counts.
        restored.Notifications.Add(new Notification { PatientId = patient.Id, Type = "welcome",
            Message = "Duplicate synthetic", IdempotencyKey = "snapshot-key" });
        var error = await Assert.ThrowsAsync<DbUpdateException>(() => restored.SaveChangesAsync());
        Assert.Contains(((SqlException)error.InnerException!).Number, new[] { 2601, 2627 });
        restored.ChangeTracker.Clear();
        Assert.Single(await restored.Notifications.AsNoTracking().ToArrayAsync());
        await Execute($"DBCC CHECKDB ({Identifier(target.DatabaseName)}) WITH NO_INFOMSGS, ALL_ERRORMSGS;");
        Console.WriteLine($"SQL recovery drill: backup {backupMs} ms; restore {restoreMs} ms; snapshot and source verified.");
    }
}
