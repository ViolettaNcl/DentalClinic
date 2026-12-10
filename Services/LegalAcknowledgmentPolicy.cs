namespace DentalClinic.Services;
/// <summary>Versioned terms and age self-attestation, not clinical or marketing consent.</summary>
public static class LegalAcknowledgmentPolicy
{
    public const string CurrentVersion = "2026-12-10-v1";
    public static bool IsAccepted(bool termsAccepted, bool adultConfirmed, string? version)
        => termsAccepted && adultConfirmed && string.Equals(version, CurrentVersion, StringComparison.Ordinal);
}
