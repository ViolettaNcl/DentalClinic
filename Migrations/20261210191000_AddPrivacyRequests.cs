using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace DentalClinic.Migrations;
[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210191000_AddPrivacyRequests")]
public sealed class AddPrivacyRequests : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
IF OBJECT_ID('dbo.PrivacyRequests','U') IS NULL
BEGIN
 CREATE TABLE dbo.PrivacyRequests (
 Id int IDENTITY(1,1) NOT NULL CONSTRAINT PK_PrivacyRequests PRIMARY KEY,
 PatientId int NOT NULL, Kind nvarchar(30) NOT NULL, CreatedAt datetime2 NOT NULL,
 ClosedAt datetime2 NULL, ClosedByAdminId int NULL, Resolution nvarchar(20) NULL,
 CONSTRAINT CK_PrivacyRequests_Kind CHECK (Kind IN ('access','correction','deletion','restriction','withdrawal','marketing-opt-out')),
 CONSTRAINT CK_PrivacyRequests_Resolution CHECK ((ClosedAt IS NULL AND ClosedByAdminId IS NULL AND Resolution IS NULL) OR (ClosedAt IS NOT NULL AND ClosedByAdminId IS NOT NULL AND Resolution IS NOT NULL AND Resolution IN ('fulfilled','denied','withdrawn')))
 );
 CREATE UNIQUE INDEX IX_PrivacyRequests_PatientId_Kind ON dbo.PrivacyRequests(PatientId,Kind) WHERE ClosedAt IS NULL;
 CREATE INDEX IX_PrivacyRequests_ClosedAt_CreatedAt ON dbo.PrivacyRequests(ClosedAt,CreatedAt);
END
""");
    protected override void Down(MigrationBuilder migrationBuilder) { /* preserve evidence */ }
}
