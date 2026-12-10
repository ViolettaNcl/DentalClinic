using System.ComponentModel.DataAnnotations;
namespace DentalClinic.Models;
public sealed class MarketingPreferenceEvent
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public bool Allowed { get; set; }
    [Required, StringLength(40)] public string Version { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
