using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DentalClinic.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261213210000_EnsureAdminCreatedAt")]
public sealed class EnsureAdminCreatedAt : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Legacy installations may already have this column. Never overwrite
        // actual timestamps. For missing columns, the migration time is the
        // best available baseline, not a reconstruction of account creation.
        migrationBuilder.Sql("""
            IF COL_LENGTH(N'dbo.Admins', N'CreatedAt') IS NULL
                ALTER TABLE dbo.Admins ADD CreatedAt datetime2 NOT NULL
                    CONSTRAINT DF_Admins_CreatedAt DEFAULT (SYSUTCDATETIME()) WITH VALUES;
            """);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Preserve a column which may predate this migration and contain
        // administrator-managed historical timestamps.
    }
}
