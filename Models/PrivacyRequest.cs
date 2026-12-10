using System.ComponentModel.DataAnnotations;
namespace DentalClinic.Models;
public sealed class PrivacyRequest
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    [Required, StringLength(30)] public required string Kind { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ClosedAt { get; set; }
    public int? ClosedByAdminId { get; set; }
    [StringLength(20)] public string? Resolution { get; set; }
}
