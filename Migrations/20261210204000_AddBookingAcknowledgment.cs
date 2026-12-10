using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace DentalClinic.Migrations;
[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210204000_AddBookingAcknowledgment")]
public sealed class AddBookingAcknowledgment : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
IF COL_LENGTH('dbo.AppointmentRequests', 'LegalVersion') IS NULL ALTER TABLE [dbo].[AppointmentRequests] ADD [LegalVersion] nvarchar(40) NULL;
IF COL_LENGTH('dbo.AppointmentRequests', 'LegalAcceptedAt') IS NULL ALTER TABLE [dbo].[AppointmentRequests] ADD [LegalAcceptedAt] datetime2 NULL;
IF COL_LENGTH('dbo.AppointmentRequests', 'AdultConfirmed') IS NULL ALTER TABLE [dbo].[AppointmentRequests] ADD [AdultConfirmed] bit NULL;
""");
    }
    protected override void Down(MigrationBuilder migrationBuilder) { /* preserve evidence */ }
}
