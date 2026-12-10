using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DentalClinic.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210190000_AddRegistrationAcknowledgment")]
public sealed class AddRegistrationAcknowledgment : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
IF COL_LENGTH('dbo.Patients', 'LegalVersion') IS NULL ALTER TABLE [dbo].[Patients] ADD [LegalVersion] nvarchar(40) NULL;
IF COL_LENGTH('dbo.Patients', 'LegalAcceptedAt') IS NULL ALTER TABLE [dbo].[Patients] ADD [LegalAcceptedAt] datetime2 NULL;
IF COL_LENGTH('dbo.Patients', 'AdultConfirmed') IS NULL ALTER TABLE [dbo].[Patients] ADD [AdultConfirmed] bit NULL;
""");
    }
    protected override void Down(MigrationBuilder migrationBuilder) { /* preserve evidence */ }
}
