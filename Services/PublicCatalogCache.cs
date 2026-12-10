namespace DentalClinic.Services;

// Only immutable public catalogue DTO snapshots; never patient/admin data.
// Per-process, bounded TTL, one concurrent refresh per key. A write advances the
// generation so a read started before the write cannot repopulate stale data.
public sealed class PublicCatalogCache
{
 public const string Doctors="doctors", Services="services";
 private sealed class Slot
 {
  public readonly SemaphoreSlim Gate=new(1,1);
  public readonly object Sync=new();
  public long Generation;
  public object? Value;
  public DateTimeOffset Expires;
 }
 private readonly Slot doctors=new(),services=new();
 private Slot GetSlot(string key)=>key switch{Doctors=>doctors,Services=>services,_=>throw new ArgumentOutOfRangeException(nameof(key))};
 public async Task<T> GetAsync<T>(string key,Func<Task<T>> load,CancellationToken ct) where T:class
 {
  var slot=GetSlot(key);
  await slot.Gate.WaitAsync(ct);
  try
  {
   long generation;
   lock(slot.Sync)
   {
    if(slot.Value is T cached && slot.Expires>DateTimeOffset.UtcNow)return cached;
    generation=slot.Generation;
   }
   var value=await load();
   lock(slot.Sync)
   {
    if(generation==slot.Generation){slot.Value=value;slot.Expires=DateTimeOffset.UtcNow.AddSeconds(60);}
   }
   return value;
  }
  finally{slot.Gate.Release();}
 }
 public void Invalidate(string key)
 {
  var slot=GetSlot(key);
  lock(slot.Sync){slot.Generation++;slot.Value=null;}
 }
}
