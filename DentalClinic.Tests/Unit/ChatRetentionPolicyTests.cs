using DentalClinic.Data;
using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Xunit;
namespace DentalClinic.Tests.Unit;
public sealed class ChatRetentionPolicyTests
{
    [Fact]
    public async Task CleanupPreservesOnlyRelevantPendingAccountMessagesAndStillMinimizesIp()
    {
        var options=new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
        await using var db=new ApplicationDbContext(options);
        var now=DateTime.UtcNow;
        db.Patients.AddRange(new Patient{Id=1,FirstName="Hold",Email="hold@example.com",PasswordHash="unused"},
            new Patient{Id=2,FirstName="Other",Email="other@example.com",PasswordHash="unused"});
        db.PrivacyRequests.AddRange(new PrivacyRequest{PatientId=1,Kind="access"},
            new PrivacyRequest{PatientId=2,Kind="marketing-opt-out"});
        db.ChatMessageLogs.AddRange(new ChatMessageLog{PatientId=1,SessionId="held",Text="old",CreatedAt=now.AddDays(-40),ClientIp="203.0.113.1"},
            new ChatMessageLog{PatientId=2,SessionId="other",Text="old",CreatedAt=now.AddDays(-40)},
            new ChatMessageLog{SessionId="guest",Text="old",CreatedAt=now.AddDays(-40)},
            new ChatMessageLog{PatientId=2,SessionId="recent",Text="new",CreatedAt=now});
        await db.SaveChangesAsync();
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{["Chat:MessageRetentionDays"]="30",["Chat:IpRetentionHours"]="24"}).Build();
        var result=await new ChatRetentionService(db,config).CleanupAsync();
        Assert.Equal(1,result.MessagesProtectedByPendingRequests);
        Assert.Equal(2,result.MessagesDeleted);
        Assert.Equal(1,result.IpPseudonymsCleared);
        Assert.Null((await db.ChatMessageLogs.SingleAsync(x=>x.SessionId=="held")).ClientIp);
        Assert.Equal(2,await db.ChatMessageLogs.CountAsync());
        var hold=await db.PrivacyRequests.SingleAsync(x=>x.Kind=="access");
        hold.ClosedAt=now;hold.Resolution="fulfilled";hold.ClosedByAdminId=1;
        await db.SaveChangesAsync();
        var next=await new ChatRetentionService(db,config).CleanupAsync();
        Assert.Equal(0,next.MessagesProtectedByPendingRequests);
        Assert.Equal(1,next.MessagesDeleted);
        Assert.Equal("recent",(await db.ChatMessageLogs.SingleAsync()).SessionId);
    }
    [Theory]
    [InlineData(0,0,1,1)]
    [InlineData(900,900,365,168)]
    public void RetentionLimitsAreBounded(int days,int hours,int expectedDays,int expectedHours)
    {
        var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{
            ["Chat:MessageRetentionDays"]=days.ToString(),["Chat:IpRetentionHours"]=hours.ToString()}).Build();
        var w=ChatRetentionPolicy.Window(config,DateTime.UtcNow);
        Assert.Equal(expectedDays,w.MessageDays);Assert.Equal(expectedHours,w.IpHours);
    }
}
