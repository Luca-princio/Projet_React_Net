using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── DEMANDE CIN ──
    public record DemandeCreateDto(int CitoyenId);
    public record DemandeStatusDto(StatutDemande Statut, string? Commentaire);

    public record DemandeResponseDto(
        int Id, int CitoyenId, string CitoyenNomComplet,
        StatutDemande Statut, string? Commentaire,
        DateTime CreatedAt, DateTime? TraiteeAt);
}