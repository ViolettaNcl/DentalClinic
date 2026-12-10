using DentalClinic.Services;
using Xunit;
namespace DentalClinic.Tests.Unit;
public sealed class PublicCatalogCacheTests
{
 [Fact]
 public async Task ReusesSnapshotAndInvalidatesOnlyEditedCatalogue()
 {
  var cache=new PublicCatalogCache();int loads=0;
  Task<string[]> Load(){loads++;return Task.FromResult(new[]{loads.ToString()});}
  Assert.Equal("1",(await cache.GetAsync(PublicCatalogCache.Doctors,Load,default))[0]);
  Assert.Equal("1",(await cache.GetAsync(PublicCatalogCache.Doctors,Load,default))[0]);
  cache.Invalidate(PublicCatalogCache.Services);
  Assert.Equal("1",(await cache.GetAsync(PublicCatalogCache.Doctors,Load,default))[0]);
  cache.Invalidate(PublicCatalogCache.Doctors);
  Assert.Equal("2",(await cache.GetAsync(PublicCatalogCache.Doctors,Load,default))[0]);
 }
 [Fact]
 public async Task InvalidatedInFlightSnapshotIsNotReused()
 {
  var cache=new PublicCatalogCache();var delayed=new TaskCompletionSource<string[]>();
  var task=cache.GetAsync(PublicCatalogCache.Doctors,()=>delayed.Task,default);
  cache.Invalidate(PublicCatalogCache.Doctors);delayed.SetResult(new[]{"old"});await task;
  Assert.Equal("new",(await cache.GetAsync(PublicCatalogCache.Doctors,()=>Task.FromResult(new[]{"new"}),default))[0]);
 }
}
