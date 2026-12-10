using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace DentalClinic.Migrations;
[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210213000_AddMarketingPreferenceEvents")]
public sealed class AddMarketingPreferenceEvents : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
IF OBJECT_ID('dbo.MarketingPreferenceEvents','U') IS NULL
BEGIN
 CREATE TABLE dbo.MarketingPreferenceEvents (
 Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_MarketingPreferenceEvents PRIMARY KEY,
 PatientId int NOT NULL, Allowed bit NOT NULL, Version nvarchar(40) NOT NULL, CreatedAt datetime2 NOT NULL
 );
 CREATE INDEX IX_MarketingPreferenceEvents_PatientId_Id ON dbo.MarketingPreferenceEvents(PatientId,Id);
END
""");
    protected override void Down(MigrationBuilder migrationBuilder) { /* preserve consent evidence */ }
}
