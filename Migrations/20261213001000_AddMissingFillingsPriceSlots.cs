using DentalClinic.Data;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DentalClinic.Migrations;

[DbContext(typeof(ApplicationDbContext))]
[Migration("20261213001000_AddMissingFillingsPriceSlots")]
public sealed class AddMissingFillingsPriceSlots : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        // Fresh databases are populated by DbSeeder after migrations.
        // On an existing catalogue, fill only absent slots, including checks
        // for inactive records so administrative deactivation is respected.
        migrationBuilder.Sql("""
IF EXISTS (SELECT 1 FROM [dbo].[Services])
BEGIN
    IF NOT EXISTS (SELECT 1 FROM [dbo].[Services] WHERE [PageUrl] = N'/pages/services/fillings.html' AND [SortOrder] = 2)
        INSERT INTO [dbo].[Services] ([Category], [Name], [Description], [PriceFrom], [PriceTo], [Keywords], [PageUrl], [IsActive], [SortOrder])
        VALUES (N'Пломбы', N'Композитная пломба + консультация', N'Ориентировочная стоимость лечения с осмотром', 3500, 3500, N'композит,пломб,консультац', N'/pages/services/fillings.html', 1, 2);

    IF NOT EXISTS (SELECT 1 FROM [dbo].[Services] WHERE [PageUrl] = N'/pages/services/fillings.html' AND [SortOrder] = 3)
        INSERT INTO [dbo].[Services] ([Category], [Name], [Description], [PriceFrom], [PriceTo], [Keywords], [PageUrl], [IsActive], [SortOrder])
        VALUES (N'Пломбы', N'Комплексное лечение', N'Ориентировочная стоимость плана для нескольких зубов', 5000, 5000, N'пломб,комплексное лечение', N'/pages/services/fillings.html', 1, 3);
END;
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        // Preserve admin-managed catalogue records rather than deleting
        // services whose prices or other attributes may have changed.
    }
}
