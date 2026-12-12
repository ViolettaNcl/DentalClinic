using DentalClinic.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using Xunit;

namespace DentalClinic.Tests.Unit;

public class DbSeederConcurrencyTests
{
    [Fact]
    public async Task ConcurrentSeeders_DoNotDuplicateStarterRows()
    {
        var databaseName = $"db-seeder-concurrency-{Guid.NewGuid():N}";
        var root = new InMemoryDatabaseRoot();

        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName, root)
            .Options;

        await using var first = new ApplicationDbContext(options);
        await using var second = new ApplicationDbContext(options);

        await Task.WhenAll(
            DbSeeder.SeedAsync(first),
            DbSeeder.SeedAsync(second));

        await using var verification = new ApplicationDbContext(options);
        var doctors = await verification.Doctors.AsNoTracking().ToListAsync();
        var services = await verification.Services.AsNoTracking().ToListAsync();

        Assert.Equal(2, doctors.Count);
        Assert.Equal(2, doctors.Select(d => d.FullName).Distinct().Count());

        Assert.Equal(25, services.Count);
        var fillings = services.Where(s => s.PageUrl == "/pages/services/fillings.html").OrderBy(s => s.SortOrder).ToArray();
        Assert.Equal(new[] { 1, 2, 3 }, fillings.Select(s => s.SortOrder).ToArray());
        Assert.Equal(new[] { 2500m, 3500m, 5000m }, fillings.Select(s => s.PriceFrom).ToArray());
        Assert.Equal(3500m, fillings[1].PriceTo);
        Assert.Equal(5000m, fillings[2].PriceTo);
        Assert.Equal(
            services.Count,
            services.Select(s => $"{s.Category}\u001F{s.Name}").Distinct().Count());
    }
}
