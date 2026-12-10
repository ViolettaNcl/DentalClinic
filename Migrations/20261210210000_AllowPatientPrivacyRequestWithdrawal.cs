using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DentalClinic.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210210000_AllowPatientPrivacyRequestWithdrawal")]
public sealed class AllowPatientPrivacyRequestWithdrawal : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder) => migrationBuilder.Sql("""
IF OBJECT_ID('dbo.PrivacyRequests', 'U') IS NOT NULL
BEGIN
 IF OBJECT_ID('dbo.CK_PrivacyRequests_Resolution', 'C') IS NOT NULL
   ALTER TABLE dbo.PrivacyRequests DROP CONSTRAINT CK_PrivacyRequests_Resolution;
 ALTER TABLE dbo.PrivacyRequests WITH CHECK ADD CONSTRAINT CK_PrivacyRequests_Resolution CHECK (
   (ClosedAt IS NULL AND ClosedByAdminId IS NULL AND Resolution IS NULL)
   OR (ClosedAt IS NOT NULL AND Resolution IS NOT NULL AND (
      (ClosedByAdminId IS NOT NULL AND Resolution IN ('fulfilled','denied','withdrawn'))
      OR (ClosedByAdminId IS NULL AND Resolution = 'withdrawn' AND Kind IN ('access','correction','deletion'))
   ))
 );
END
""");
    protected override void Down(MigrationBuilder migrationBuilder) { /* preserve patient withdrawal evidence */ }
}
