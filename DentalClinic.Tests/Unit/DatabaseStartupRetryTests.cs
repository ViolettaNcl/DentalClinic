using System.ComponentModel;
using DentalClinic.Services;
using Microsoft.Extensions.Logging.Abstractions;
using Xunit;

namespace DentalClinic.Tests.Unit;

public class DatabaseStartupRetryTests
{
    [Theory]
    [InlineData(258, true)]
    [InlineData(10060, true)]
    [InlineData(11001, true)]
    [InlineData(5, false)]
    [InlineData(18456, false)]
    public void NativeErrorsAreClassifiedWithoutMessageMatching(int number, bool expected)
    {
        Assert.Equal(expected, DatabaseStartupRetry.IsRetryable(new Win32Exception(number)));
    }

    [Fact]
    public async Task TransientConnectionFailureRecoversBeforeMigration()
    {
        int calls = 0;
        var delays = new List<double>();
        await DatabaseStartupRetry.WaitAsync(_ =>
        {
            if (++calls < 3) throw new Win32Exception(258);
            return Task.CompletedTask;
        }, NullLogger.Instance, delay: (d, _) =>
        {
            delays.Add(d.TotalSeconds);
            return Task.CompletedTask;
        });
        Assert.Equal(3, calls);
        Assert.Equal(new double[] { 3, 6 }, delays);
    }

    [Fact]
    public async Task PersistentFailureStopsAfterFourAttempts()
    {
        int calls = 0;
        var delays = new List<double>();
        await Assert.ThrowsAsync<TimeoutException>(() => DatabaseStartupRetry.WaitAsync(_ =>
        {
            calls++;
            throw new Win32Exception(258);
        }, NullLogger.Instance, delay: (d, _) =>
        {
            delays.Add(d.TotalSeconds);
            return Task.CompletedTask;
        }));
        Assert.Equal(4, calls);
        Assert.Equal(new double[] { 3, 6, 12 }, delays);
    }

    [Fact]
    public async Task PermanentFailureIsNotRetried()
    {
        int calls = 0;
        await Assert.ThrowsAsync<InvalidOperationException>(() => DatabaseStartupRetry.WaitAsync(_ =>
        {
            calls++;
            throw new InvalidOperationException("configuration rejected");
        }, NullLogger.Instance, delay: (_, _) => throw new Exception("unexpected delay")));
        Assert.Equal(1, calls);
    }

    [Fact]
    public async Task CancellationPreventsAnyProbe()
    {
        using var cts = new CancellationTokenSource();
        cts.Cancel();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => DatabaseStartupRetry.WaitAsync(
            _ => throw new Exception("unexpected probe"), NullLogger.Instance, cts.Token));
    }
}
