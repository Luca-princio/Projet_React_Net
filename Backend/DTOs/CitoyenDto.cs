using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── CITOYEN ──
    public record CitoyenCreateDto(
        string Nom, string Prenom, DateTime DateNaissance,
        string? NumCIN, int FokontanyId,
        int? UtilisateurId = null);

    public record CitoyenUpdateDto(
        string? Nom, string? Prenom,
        string? NumCIN, int? FokontanyId);

    public record CitoyenResponseDto(
        int Id, string Nom, string Prenom, DateTime DateNaissance,
        string? NumCIN, StatutCIN StatutCIN, string? QRCode,
        string? PhotoUrl, string FokontanyNom);
}