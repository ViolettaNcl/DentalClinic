using DentalClinic.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace DentalClinic.SqlLab;

// Never read appsettings, the application's connection string, or a remote host.
// A random marker must exist on the disposable container before creating a DB.
internal sealed class SqlLabDatabase
{
    private readonly string _password;
    private readonly string _database;
    private SqlLabDatabase(string password, string database)
    {
        _password = password;
        _database = database;
    }

    private string Connection(string catalog) => new SqlConnectionStringBuilder
    {
        DataSource = "tcp:127.0.0.1,15433",
        InitialCatalog = catalog,
        UserID = "sa",
        Password = _password,
        TrustServerCertificate = true,
        ConnectTimeout = 5,
        Pooling = false,
        ApplicationName = "DentalClinic.SqlLab"
    }.ConnectionString;

    public static async Task<SqlLabDatabase> OpenAsync(bool httpFixture = false)
    {
        var password = Environment.GetEnvironmentVariable("DC_SQL_LAB_PASSWORD");
        var marker = Environment.GetEnvironmentVariable("DC_SQL_LAB_TOKEN");
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(marker) ||
            !Guid.TryParseExact(marker, "N", out _))
            throw new InvalidOperationException("Run SQL Lab through its disposable container workflow.");
        var lab = new SqlLabDatabase(password, httpFixture ? $"DentalClinicLab_Http_{marker}" : $"DentalClinicLab_{Guid.NewGuid():N}");
        await using var master = new SqlConnection(lab.Connection("master"));
        await master.OpenAsync();
        await using var command = master.CreateCommand();
        command.CommandText = "SELECT COUNT(*) FROM dbo.DentalClinicLabMarker WHERE Token = @marker";
        command.Parameters.AddWithValue("@marker", marker);
        if (Convert.ToInt32(await command.ExecuteScalarAsync()) != 1)
            throw new InvalidOperationException("Disposable SQL Lab marker mismatch.");
        return lab;
    }

    public ApplicationDbContext CreateContext() => new(
        new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseSqlServer(Connection(_database), sql => sql.CommandTimeout(30))
            .Options);

    // Database teardown belongs to the container lifecycle. No DROP DATABASE
    // command is issued by these tests, even when an assertion fails.
}
