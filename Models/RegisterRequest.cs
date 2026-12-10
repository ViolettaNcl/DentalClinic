using System.ComponentModel.DataAnnotations;

namespace DentalClinic.Models
{
    public class RegisterRequest
    {
        [Required]
        [StringLength(100)]
        public required string FirstName { get; set; }

        [Required]
        [StringLength(320)]
        [EmailAddress]
        public required string Email { get; set; }

        [Required]
        [StringLength(100, MinimumLength = 8)]
        public required string Password { get; set; }

        public bool TermsAccepted { get; set; }
        public bool AdultConfirmed { get; set; }
        [StringLength(40)]
        public string? LegalVersion { get; set; }
    }
}
