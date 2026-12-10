using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace DentalClinic.Migrations;
[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210234500_AddReadPathIndexes")]
public sealed class AddReadPathIndexes : Migration
{
 protected override void Up(MigrationBuilder migrationBuilder)=>migrationBuilder.Sql("""
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Doctors') AND name='IX_Doctors_IsActive_FullName')
 CREATE INDEX [IX_Doctors_IsActive_FullName] ON [dbo].[Doctors] ([IsActive], [FullName]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Services') AND name='IX_Services_IsActive_Category_SortOrder_Id')
 CREATE INDEX [IX_Services_IsActive_Category_SortOrder_Id] ON [dbo].[Services] ([IsActive], [Category], [SortOrder], [Id]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.AppointmentRequests') AND name='IX_AppointmentRequests_PatientId_Status_CreatedAt')
 CREATE INDEX [IX_AppointmentRequests_PatientId_Status_CreatedAt] ON [dbo].[AppointmentRequests] ([PatientId], [Status], [CreatedAt]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.AppointmentRequests') AND name='IX_AppointmentRequests_Status_CreatedAt')
 CREATE INDEX [IX_AppointmentRequests_Status_CreatedAt] ON [dbo].[AppointmentRequests] ([Status], [CreatedAt]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.AppointmentRequests') AND name='IX_AppointmentRequests_Status_AppointmentDate')
 CREATE INDEX [IX_AppointmentRequests_Status_AppointmentDate] ON [dbo].[AppointmentRequests] ([Status], [AppointmentDate]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Reviews') AND name='IX_Reviews_PatientId_CreatedAt')
 CREATE INDEX [IX_Reviews_PatientId_CreatedAt] ON [dbo].[Reviews] ([PatientId], [CreatedAt]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Reviews') AND name='IX_Reviews_Status_CreatedAt')
 CREATE INDEX [IX_Reviews_Status_CreatedAt] ON [dbo].[Reviews] ([Status], [CreatedAt]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Notifications') AND name='IX_Notifications_PatientId_CreatedAt_Id')
 CREATE INDEX [IX_Notifications_PatientId_CreatedAt_Id] ON [dbo].[Notifications] ([PatientId], [CreatedAt], [Id]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.Notifications') AND name='IX_Notifications_PatientId_Type_RelatedId')
 CREATE INDEX [IX_Notifications_PatientId_Type_RelatedId] ON [dbo].[Notifications] ([PatientId], [Type], [RelatedId]);
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id=OBJECT_ID('dbo.PrivacyRequests') AND name='IX_PrivacyRequests_PatientId_Id')
 CREATE INDEX [IX_PrivacyRequests_PatientId_Id] ON [dbo].[PrivacyRequests] ([PatientId], [Id]);
""");
 protected override void Down(MigrationBuilder migrationBuilder)=>migrationBuilder.Sql("""
DROP INDEX IF EXISTS [IX_Doctors_IsActive_FullName] ON [dbo].[Doctors];
DROP INDEX IF EXISTS [IX_Services_IsActive_Category_SortOrder_Id] ON [dbo].[Services];
DROP INDEX IF EXISTS [IX_AppointmentRequests_PatientId_Status_CreatedAt] ON [dbo].[AppointmentRequests];
DROP INDEX IF EXISTS [IX_AppointmentRequests_Status_CreatedAt] ON [dbo].[AppointmentRequests];
DROP INDEX IF EXISTS [IX_AppointmentRequests_Status_AppointmentDate] ON [dbo].[AppointmentRequests];
DROP INDEX IF EXISTS [IX_Reviews_PatientId_CreatedAt] ON [dbo].[Reviews];
DROP INDEX IF EXISTS [IX_Reviews_Status_CreatedAt] ON [dbo].[Reviews];
DROP INDEX IF EXISTS [IX_Notifications_PatientId_CreatedAt_Id] ON [dbo].[Notifications];
DROP INDEX IF EXISTS [IX_Notifications_PatientId_Type_RelatedId] ON [dbo].[Notifications];
DROP INDEX IF EXISTS [IX_PrivacyRequests_PatientId_Id] ON [dbo].[PrivacyRequests];
""");
}
