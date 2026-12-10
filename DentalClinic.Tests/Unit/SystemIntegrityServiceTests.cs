using DentalClinic.Data;
using DentalClinic.Models;
using DentalClinic.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Xunit;
namespace DentalClinic.Tests.Unit;
public sealed class SystemIntegrityServiceTests
{
 [Fact]
 public async Task FlagsAnomaliesWithoutChangingRows()
 {
  var options=new DbContextOptionsBuilder<ApplicationDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
  await using var db=new ApplicationDbContext(options);
  var config=new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string,string?>{["BackgroundJobs:PendingRequestExpiryDays"]="14"}).Build();
  var clock=new ClinicClock(config,TimeProvider.System);
  var now=DateTime.UtcNow;var slot=clock.Now.AddDays(1);
  db.Doctors.Add(new Doctor{Id=1,FullName="Demo",IsActive=true});
  db.AppointmentRequests.AddRange(
    new AppointmentRequest{Phone="1234567890",DoctorId=1,AppointmentDate=slot,Status="pending",CreatedAt=now.AddDays(-20)},
    new AppointmentRequest{Phone="1234567891",DoctorId=1,AppointmentDate=slot,Status="confirmed"},
    new AppointmentRequest{Phone="1234567892",DoctorId=1,AppointmentDate=slot,Status="cancelled"},
    new AppointmentRequest{Phone="1234567893",PatientId=999,DoctorId=999,Status="pending"});
  db.ClinicKnowledgeItems.Add(new ClinicKnowledgeItem{Category="booking",Title="Demo",Content="Sample",IsActive=true});
  db.Reviews.Add(new Review{PatientId=999,Rating=9,Text="test"});
  await db.SaveChangesAsync();
  var signals=(await new SystemIntegrityService(db,config,clock).ReadAsync(now,default)).ToDictionary(s=>s.Code,s=>s.Count);
  Assert.Equal(14,signals.Count);
  Assert.Equal(1,signals["duplicateExactSlots"]);Assert.Equal(1,signals["orphanAppointments"]);Assert.Equal(1,signals["openMissingDoctor"]);
  Assert.Equal(1,signals["orphanReviews"]);Assert.Equal(1,signals["invalidReviewRatings"]);Assert.Equal(1,signals["stalePending"]);Assert.Equal(1,signals["unreviewedKnowledge"]);
  Assert.Equal(4,await db.AppointmentRequests.CountAsync());Assert.Equal(9,(await db.Reviews.SingleAsync()).Rating);
  Assert.False(db.ChangeTracker.HasChanges());
 }
}
