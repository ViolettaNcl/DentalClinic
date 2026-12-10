using Microsoft.EntityFrameworkCore;
using DentalClinic.Models;

namespace DentalClinic.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Patient> Patients { get; set; }
        public DbSet<PrivacyRequest> PrivacyRequests { get; set; }
        public DbSet<AdminAuditEvent> AdminAuditEvents { get; set; }
        public DbSet<MarketingPreferenceEvent> MarketingPreferenceEvents { get; set; }
        public DbSet<AppointmentRequest> AppointmentRequests { get; set; }
        public DbSet<Doctor> Doctors { get; set; }
        public DbSet<Admin> Admins { get; set; }
        public DbSet<Review> Reviews { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<Service> Services { get; set; }
        public DbSet<ChatMessageLog> ChatMessageLogs { get; set; }
        public DbSet<PaidApiUsageWindow> PaidApiUsageWindows { get; set; }
        public DbSet<ClinicKnowledgeItem> ClinicKnowledgeItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            modelBuilder.Entity<Doctor>().HasIndex(e => new { e.IsActive, e.FullName }).HasDatabaseName("IX_Doctors_IsActive_FullName");
            modelBuilder.Entity<Service>().HasIndex(e => new { e.IsActive, e.Category, e.SortOrder, e.Id }).HasDatabaseName("IX_Services_IsActive_Category_SortOrder_Id");
            modelBuilder.Entity<AppointmentRequest>().HasIndex(e => new { e.PatientId, e.Status, e.CreatedAt }).HasDatabaseName("IX_AppointmentRequests_PatientId_Status_CreatedAt");
            modelBuilder.Entity<AppointmentRequest>().HasIndex(e => new { e.Status, e.CreatedAt }).HasDatabaseName("IX_AppointmentRequests_Status_CreatedAt");
            modelBuilder.Entity<AppointmentRequest>().HasIndex(e => new { e.Status, e.AppointmentDate }).HasDatabaseName("IX_AppointmentRequests_Status_AppointmentDate");
            modelBuilder.Entity<Review>().HasIndex(e => new { e.PatientId, e.CreatedAt }).HasDatabaseName("IX_Reviews_PatientId_CreatedAt");
            modelBuilder.Entity<Review>().HasIndex(e => new { e.Status, e.CreatedAt }).HasDatabaseName("IX_Reviews_Status_CreatedAt");
            modelBuilder.Entity<Notification>().HasIndex(e => new { e.PatientId, e.CreatedAt, e.Id }).HasDatabaseName("IX_Notifications_PatientId_CreatedAt_Id");
            modelBuilder.Entity<Notification>().HasIndex(e => new { e.PatientId, e.Type, e.RelatedId }).HasDatabaseName("IX_Notifications_PatientId_Type_RelatedId");
            modelBuilder.Entity<PrivacyRequest>().HasIndex(e => new { e.PatientId, e.Id }).HasDatabaseName("IX_PrivacyRequests_PatientId_Id");
            modelBuilder.Entity<PrivacyRequest>().HasIndex(r => new { r.PatientId, r.Kind }).IsUnique().HasFilter("[ClosedAt] IS NULL");
            modelBuilder.Entity<PrivacyRequest>().HasIndex(r => new { r.ClosedAt, r.CreatedAt });
            modelBuilder.Entity<PrivacyRequest>().Property(r => r.ClosedAt).IsConcurrencyToken();
            modelBuilder.Entity<AdminAuditEvent>().HasIndex(r=>r.CreatedAt);
            modelBuilder.Entity<ClinicKnowledgeItem>().Property(r=>r.UpdatedAt).IsConcurrencyToken();
            modelBuilder.Entity<MarketingPreferenceEvent>().HasIndex(r => new { r.PatientId, r.Id });

            modelBuilder.Entity<Patient>()
                .Property(p => p.Email)
                .HasMaxLength(320);
            modelBuilder.Entity<Patient>()
                .HasIndex(p => p.Email)
                .IsUnique();

            modelBuilder.Entity<Admin>()
                .Property(a => a.Email)
                .HasMaxLength(320);
            modelBuilder.Entity<Admin>()
                .HasIndex(a => a.Email)
                .IsUnique();

            modelBuilder.Entity<AppointmentRequest>()
                .HasOne<Patient>()
                .WithMany()
                .HasForeignKey(a => a.PatientId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<AppointmentRequest>()
                .HasOne<Doctor>()
                .WithMany()
                .HasForeignKey(a => a.DoctorId)
                .OnDelete(DeleteBehavior.SetNull);

            modelBuilder.Entity<Review>()
                .Property(r => r.Status)
                .HasMaxLength(40);
            modelBuilder.Entity<Review>()
                .HasIndex(r => r.Status);
            modelBuilder.Entity<Review>()
                .HasOne<Patient>()
                .WithMany()
                .HasForeignKey(r => r.PatientId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Review>()
                .ToTable(table =>
                {
                    table.HasCheckConstraint(
                        "CK_Reviews_Rating",
                        "[Rating] BETWEEN 1 AND 5");
                    table.HasCheckConstraint(
                        "CK_Reviews_Status",
                        "[Status] IN ('pending', 'approved', 'rejected')");
                });

            modelBuilder.Entity<Notification>()
                .HasIndex(n => new { n.PatientId, n.IsRead });
            modelBuilder.Entity<Notification>()
                .HasIndex(n => n.IdempotencyKey)
                .IsUnique()
                .HasFilter("[IdempotencyKey] IS NOT NULL");
            modelBuilder.Entity<Notification>()
                .HasOne<Patient>()
                .WithMany()
                .HasForeignKey(n => n.PatientId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Notification>()
                .ToTable(table => table.HasCheckConstraint(
                    "CK_Notifications_Type",
                    "[Type] IN ('welcome', 'appointment_confirmed', 'appointment_cancelled', 'appointment_completed', 'appointment_reminder', 'appointment_followup', 'review_approved', 'review_rejected')"));

            modelBuilder.Entity<ChatMessageLog>()
                .HasOne<Patient>()
                .WithMany()
                .HasForeignKey(c => c.PatientId)
                .OnDelete(DeleteBehavior.SetNull);
            modelBuilder.Entity<ChatMessageLog>()
                .ToTable(table =>
                {
                    table.HasCheckConstraint(
                        "CK_ChatMessageLogs_Role",
                        "[Role] IN ('user', 'bot')");
                    table.HasCheckConstraint(
                        "CK_ChatMessageLogs_Lang",
                        "[Lang] IN ('ru', 'en', 'fr', 'el', 'ar')");
                });

            modelBuilder.Entity<Service>()
                .HasIndex(s => new { s.Category, s.IsActive });
            modelBuilder.Entity<Service>()
                .HasIndex(s => new { s.PageUrl, s.SortOrder })
                .IsUnique()
                .HasFilter("[IsActive] = 1 AND [PageUrl] IS NOT NULL AND [SortOrder] > 0")
                .HasDatabaseName("UX_Services_ActivePageSlot");
            modelBuilder.Entity<Service>()
                .ToTable(table =>
                {
                    table.HasCheckConstraint(
                        "CK_Services_PriceRange",
                        "[PriceFrom] >= 0 AND ([PriceTo] IS NULL OR [PriceTo] >= [PriceFrom])");
                    table.HasCheckConstraint(
                        "CK_Services_SortOrder",
                        "[SortOrder] >= 0");
                });

            modelBuilder.Entity<ClinicKnowledgeItem>()
                .HasIndex(k => new { k.IsActive, k.SortOrder })
                .HasDatabaseName("IX_ClinicKnowledgeItems_ActiveSort");
            modelBuilder.Entity<ClinicKnowledgeItem>()
                .ToTable(table => table.HasCheckConstraint(
                    "CK_ClinicKnowledgeItems_SortOrder",
                    "[SortOrder] >= 0"));

            modelBuilder.Entity<Doctor>()
                .ToTable(table => table.HasCheckConstraint(
                    "CK_Doctors_ExperienceYears",
                    "[ExperienceYears] IS NULL OR [ExperienceYears] BETWEEN 0 AND 80"));

            modelBuilder.Entity<AppointmentRequest>()
                .HasIndex(a => new { a.DoctorId, a.AppointmentDate, a.Status });

            // Analytics, exports, CRM ordering and stale-request maintenance all
            // filter/order by request creation time. Keep this separate from the
            // doctor-slot index so general CreatedAt scans stay index-backed as
            // appointment history grows.
            modelBuilder.Entity<AppointmentRequest>()
                .HasIndex(a => a.CreatedAt)
                .HasDatabaseName("IX_AppointmentRequests_CreatedAt");

            modelBuilder.Entity<AppointmentRequest>()
                .ToTable(table => table.HasCheckConstraint(
                    "CK_AppointmentRequests_Status",
                    "[Status] IN ('pending', 'confirmed', 'cancelled', 'completed')"));

            modelBuilder.Entity<ChatMessageLog>()
                .HasIndex(c => c.SessionId);
            modelBuilder.Entity<ChatMessageLog>()
                .HasIndex(c => c.CreatedAt);

            modelBuilder.Entity<PaidApiUsageWindow>()
                .HasKey(x => new { x.Bucket, x.ClientKey });
            modelBuilder.Entity<PaidApiUsageWindow>()
                .Property(x => x.Bucket)
                .HasMaxLength(32);
            modelBuilder.Entity<PaidApiUsageWindow>()
                .Property(x => x.ClientKey)
                .HasMaxLength(64);
            modelBuilder.Entity<PaidApiUsageWindow>()
                .ToTable(table => table.HasCheckConstraint(
                    "CK_PaidApiUsageWindows_RequestCount",
                    "[RequestCount] >= 0"));
        }
    }
}
