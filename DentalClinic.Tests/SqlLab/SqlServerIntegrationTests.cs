using System.Data;
using DentalClinic.Controllers;
using DentalClinic.Data;
using DentalClinic.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging.Abstractions;
using DentalClinic.Models;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Xunit;

namespace DentalClinic.SqlLab;

public sealed class SqlServerIntegrationTests
{
    private const string Fillings = "/pages/services/fillings.html";
    private const string BeforeFillings = "20261210220000_AddAdminAuditAndKnowledgeReview";
    private const string BeforeCrossRole = "20260908211500_ConstrainChatLogDomains";

    [Fact]
    public async Task Fresh_database_applies_every_migration_and_seeds_idempotently()
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.Database.MigrateAsync();
        Assert.Equal(db.Database.GetMigrations().ToArray(),
            (await db.Database.GetAppliedMigrationsAsync()).ToArray());
        Assert.Empty(await db.Database.GetPendingMigrationsAsync());
        // Concurrent invocations use separate contexts and the real SQL seeder.
        await using var other = lab.CreateContext();
        await Task.WhenAll(DbSeeder.SeedAsync(db), DbSeeder.SeedAsync(other));
        db.ChangeTracker.Clear();
        var counts = (await db.Doctors.CountAsync(), await db.Services.CountAsync(),
            await db.ClinicKnowledgeItems.CountAsync());
        Assert.True(counts.Item1 > 0 && counts.Item2 > 0 && counts.Item3 > 0);
        await DbSeeder.SeedAsync(db);
        Assert.Equal(counts, (await db.Doctors.CountAsync(), await db.Services.CountAsync(),
            await db.ClinicKnowledgeItems.CountAsync()));
        // Materialize the mapped columns, not just COUNT(*). This catches drift
        // that migration discovery and in-memory model checks cannot detect.
        await db.Admins.AsNoTracking().Take(1).ToListAsync();
        await db.Patients.AsNoTracking().Take(1).ToListAsync();
        await db.Doctors.AsNoTracking().Take(1).ToListAsync();
        await db.AppointmentRequests.AsNoTracking().Take(1).ToListAsync();
        await db.Reviews.AsNoTracking().Take(1).ToListAsync();
        await db.Notifications.AsNoTracking().Take(1).ToListAsync();
        await db.Services.AsNoTracking().Take(1).ToListAsync();
        await db.ChatMessageLogs.AsNoTracking().Take(1).ToListAsync();
        await db.PaidApiUsageWindows.AsNoTracking().Take(1).ToListAsync();
        await db.ClinicKnowledgeItems.AsNoTracking().Take(1).ToListAsync();
        await db.PrivacyRequests.AsNoTracking().Take(1).ToListAsync();
        await db.AdminAuditEvents.AsNoTracking().Take(1).ToListAsync();
        await db.MarketingPreferenceEvents.AsNoTracking().Take(1).ToListAsync();
        var prices = await db.Services.Where(s => s.PageUrl == Fillings && s.IsActive)
            .OrderBy(s => s.SortOrder).Select(s => s.PriceFrom).ToArrayAsync();
        Assert.Equal(new decimal[] { 2500, 3500, 5000 }, prices);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Fillings_upgrade_preserves_existing_admin_slot_and_fills_only_absent_slot(bool active)
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.GetService<IMigrator>().MigrateAsync(BeforeFillings);
        db.Services.Add(new Service
        {
            Category = "Synthetic", Name = "Administrator override",
            PriceFrom = 4321.25m, PriceTo = 4567.89m, PageUrl = Fillings,
            SortOrder = 2, IsActive = active
        });
        await db.SaveChangesAsync();
        db.ChangeTracker.Clear();
        await db.Database.MigrateAsync();
        await db.Database.MigrateAsync();
        var rows = await db.Services.AsNoTracking().Where(s => s.PageUrl == Fillings)
            .OrderBy(s => s.SortOrder).ToArrayAsync();
        Assert.Equal(2, rows.Length);
        Assert.Equal(2, rows[0].SortOrder);
        Assert.Equal("Administrator override", rows[0].Name);
        Assert.Equal(4321.25m, rows[0].PriceFrom);
        Assert.Equal(4567.89m, rows[0].PriceTo);
        Assert.Equal(active, rows[0].IsActive);
        Assert.Equal(3, rows[1].SortOrder);
        Assert.Equal(5000m, rows[1].PriceFrom);
        Assert.True(rows[1].IsActive);
    }

    [Fact]
    public async Task Cross_role_preflight_refuses_legacy_collision_without_deleting_accounts()
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.GetService<IMigrator>().MigrateAsync(BeforeCrossRole);
        // Use the historical schema, not the current EF model with newer columns.
        await db.Database.ExecuteSqlRawAsync("""
            INSERT INTO dbo.Patients (FirstName, Email, PasswordHash, CreatedAt)
              VALUES ('Synthetic','collision@example.test','not-a-login-hash', SYSUTCDATETIME());
            INSERT INTO dbo.Admins (Email, PasswordHash, CreatedAt)
              VALUES ('collision@example.test','not-a-login-hash', SYSUTCDATETIME());
            """);
        var error = await Assert.ThrowsAsync<SqlException>(() => db.Database.MigrateAsync());
        Assert.Equal(51030, error.Number);
        Assert.DoesNotContain("20260909002000_EnforceCrossRoleEmailUniqueness",
            await db.Database.GetAppliedMigrationsAsync());
        var patients = await db.Database.SqlQueryRaw<int>(
            "SELECT COUNT(*) AS [Value] FROM dbo.Patients WHERE Email = 'collision@example.test'").SingleAsync();
        var admins = await db.Database.SqlQueryRaw<int>(
            "SELECT COUNT(*) AS [Value] FROM dbo.Admins WHERE Email = 'collision@example.test'").SingleAsync();
        Assert.Equal(1, patients);
        Assert.Equal(1, admins);
    }

    [Fact]
    public async Task Real_filtered_unique_index_and_price_constraints_reject_invalid_catalogue_rows()
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.Database.MigrateAsync();
        Service NewSlot(bool active, decimal from = 100, decimal? to = null) => new()
        {
            Category = "Synthetic", Name = "Fixture", PageUrl = "/pages/services/sql-lab.html",
            SortOrder = 1, IsActive = active, PriceFrom = from, PriceTo = to
        };
        db.Services.AddRange(NewSlot(true), NewSlot(false));
        await db.SaveChangesAsync();
        db.ChangeTracker.Clear();
        db.Services.Add(NewSlot(true));
        var duplicate = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
        Assert.Contains(((SqlException)duplicate.InnerException!).Number, new[] { 2601, 2627 });
        db.ChangeTracker.Clear();
        var invalid = NewSlot(true, 200, 100);
        invalid.SortOrder = 2;
        db.Services.Add(invalid);
        var constraint = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
        Assert.Equal(547, ((SqlException)constraint.InnerException!).Number);
        db.ChangeTracker.Clear();
        Assert.Equal(2, await db.Services.CountAsync());
        Assert.Single(await db.Services.Where(s => s.IsActive).ToArrayAsync());
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Admin_timestamp_migration_preserves_existing_values_or_backfills_only_missing_schema(bool existing)
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.GetService<IMigrator>().MigrateAsync("20261213001000_AddMissingFillingsPriceSlots");
        if (existing)
            await db.Database.ExecuteSqlRawAsync("""
                INSERT INTO dbo.Admins (Email, PasswordHash, CreatedAt)
                  VALUES ('admin@example.test','not-a-login-hash','2020-01-02T03:04:05');
                """);
        else
        {
            // Simulate a pre-EF legacy table that lacked the timestamp.
            // This DROP is confined to the random, marker-validated test database.
            await db.Database.ExecuteSqlRawAsync("ALTER TABLE dbo.Admins DROP COLUMN CreatedAt;");
            await db.Database.ExecuteSqlRawAsync("""
                INSERT INTO dbo.Admins (Email, PasswordHash) VALUES ('admin@example.test','not-a-login-hash');
                """);
        }
        var before = DateTime.UtcNow.AddSeconds(-5);
        await db.Database.MigrateAsync();
        var admin = await db.Admins.AsNoTracking().SingleAsync();
        Assert.Equal("admin@example.test", admin.Email);
        Assert.False(admin.IsSuperAdmin);
        if (existing) Assert.Equal(new DateTime(2020, 1, 2, 3, 4, 5), admin.CreatedAt);
        else Assert.InRange(admin.CreatedAt, before, DateTime.UtcNow.AddSeconds(5));
    }

    [Fact]
    public async Task Provision_http_fixture_with_one_regular_admin()
    {
        var password = Environment.GetEnvironmentVariable("DC_SQL_LAB_ADMIN_PASSWORD");
        Assert.False(string.IsNullOrWhiteSpace(password));
        var lab = await SqlLabDatabase.OpenAsync(httpFixture: true);
        await using var db = lab.CreateContext();
        await db.Database.MigrateAsync();
        await DbSeeder.SeedAsync(db);
        Assert.Empty(await db.Admins.AsNoTracking().ToArrayAsync());
        db.Admins.Add(new Admin
        {
            Email = "lab-admin@example.test",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password!),
            IsSuperAdmin = false
        });
        await db.SaveChangesAsync();
        var admin = await db.Admins.AsNoTracking().SingleAsync();
        Assert.False(admin.IsSuperAdmin);
        Assert.True(BCrypt.Net.BCrypt.Verify(password!, admin.PasswordHash));
    }

    [Fact]
    public async Task Scheduling_lock_timeout_disposes_transaction_and_allows_later_retry()
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var holder = lab.CreateContext();
        await holder.Database.MigrateAsync();
        var doctor = new Doctor { FullName = "Synthetic doctor", IsActive = true };
        holder.Doctors.Add(doctor);
        await holder.SaveChangesAsync();
        await using var held = await holder.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted);
        await holder.Database.ExecuteSqlRawAsync("""
            DECLARE @result int;
            EXEC @result = sys.sp_getapplock
                @Resource = N'DentalClinic.AppointmentScheduling',
                @LockMode = 'Exclusive', @LockOwner = 'Transaction', @LockTimeout = 5000;
            IF @result < 0 THROW 51040, 'Scheduling lock temporarily unavailable.', 1;
            """);

        await using var contender = lab.CreateContext();
        var configuration = new ConfigurationBuilder().AddInMemoryCollection(
            new Dictionary<string, string?> { ["Scheduling:TimeZoneId"] = "UTC" }).Build();
        var clock = new ClinicClock(configuration, TimeProvider.System);
        var scheduling = new AppointmentSchedulingService(contender, configuration, clock);
        var controller = new AppointmentRequestController(contender,
            NullLogger<AppointmentRequestController>.Instance, null!, scheduling, configuration)
        {
            ControllerContext = new ControllerContext { HttpContext = new DefaultHttpContext() }
        };
        var day = clock.Now.Date.AddDays(4);
        while (day.DayOfWeek == DayOfWeek.Sunday) day = day.AddDays(1);
        var dto = new CreateAppointmentRequest
        {
            FirstName = "Synthetic", Phone = "+70000000000",
            DoctorId = doctor.Id, AppointmentDate = day.AddHours(10)
        };
        var failure = await Assert.ThrowsAsync<SqlException>(
            () => controller.Create(dto, CancellationToken.None));
        Assert.Equal(51040, failure.Number);
        Assert.True(DatabaseTransientError.IsTransient(failure));
        Assert.Null(contender.Database.CurrentTransaction);
        Assert.Empty(await contender.AppointmentRequests.AsNoTracking().ToArrayAsync());

        await held.CommitAsync();
        Assert.IsType<OkObjectResult>(await controller.Create(dto, CancellationToken.None));
        Assert.Single(await contender.AppointmentRequests.AsNoTracking().ToArrayAsync());
    }

    [Fact]
    public async Task Foreign_keys_and_notification_idempotency_are_enforced_by_SQL_Server()
    {
        var lab = await SqlLabDatabase.OpenAsync();
        await using var db = lab.CreateContext();
        await db.Database.MigrateAsync();
        var patient = new Patient { FirstName = "Synthetic", Email = "notify@example.test", PasswordHash = "not-a-login-hash" };
        db.Patients.Add(patient);
        await db.SaveChangesAsync();
        Notification NewNotification(int patientId, string? key) => new()
        {
            PatientId = patientId, Type = "welcome", Message = "Synthetic message", IdempotencyKey = key
        };
        db.Notifications.AddRange(NewNotification(patient.Id, null), NewNotification(patient.Id, null),
            NewNotification(patient.Id, "synthetic-once"));
        await db.SaveChangesAsync();
        db.ChangeTracker.Clear();
        db.Notifications.Add(NewNotification(patient.Id, "synthetic-once"));
        var duplicate = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
        Assert.Contains(((SqlException)duplicate.InnerException!).Number, new[] { 2601, 2627 });
        db.ChangeTracker.Clear();
        db.Notifications.Add(NewNotification(int.MaxValue, null));
        var fk = await Assert.ThrowsAsync<DbUpdateException>(() => db.SaveChangesAsync());
        Assert.Equal(547, ((SqlException)fk.InnerException!).Number);
        db.ChangeTracker.Clear();
        Assert.Equal(3, await db.Notifications.CountAsync());
        var stored = await db.Patients.SingleAsync();
        db.Patients.Remove(stored);
        await db.SaveChangesAsync();
        Assert.Empty(await db.Notifications.AsNoTracking().ToArrayAsync());
    }
}
