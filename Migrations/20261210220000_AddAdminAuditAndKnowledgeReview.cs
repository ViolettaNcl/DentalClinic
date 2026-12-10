using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace DentalClinic.Migrations;
[DbContext(typeof(ApplicationDbContext))]
[Migration("20261210220000_AddAdminAuditAndKnowledgeReview")]
public sealed class AddAdminAuditAndKnowledgeReview : Migration
{
 protected override void Up(MigrationBuilder migrationBuilder)=>migrationBuilder.Sql("""
IF OBJECT_ID('dbo.AdminAuditEvents','U') IS NULL
BEGIN
 CREATE TABLE dbo.AdminAuditEvents (
 Id bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_AdminAuditEvents PRIMARY KEY,
 ActorAdminId int NOT NULL, Action nvarchar(48) NOT NULL, TargetType nvarchar(24) NOT NULL,
 TargetId int NOT NULL, Outcome nvarchar(24) NULL, CreatedAt datetime2 NOT NULL
 );
 CREATE INDEX IX_AdminAuditEvents_CreatedAt ON dbo.AdminAuditEvents(CreatedAt);
END
IF COL_LENGTH('dbo.ClinicKnowledgeItems','ReviewedAt') IS NULL ALTER TABLE dbo.ClinicKnowledgeItems ADD ReviewedAt datetime2 NULL;
IF COL_LENGTH('dbo.ClinicKnowledgeItems','ReviewedByAdminId') IS NULL ALTER TABLE dbo.ClinicKnowledgeItems ADD ReviewedByAdminId int NULL;
""");
 protected override void Down(MigrationBuilder migrationBuilder) { /* preserve evidence */ }
}
