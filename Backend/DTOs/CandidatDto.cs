using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── CANDIDAT ──
    public record CandidatCreateDto(
        string Nom, string Prenom, string? Programme,
        int ElectionId, int FokontanyId);

    public record CandidatResponseDto(
        int Id, string Nom, string Prenom, string? Programme,
        string? PhotoUrl, StatutCandidat Statut,
        string FokontanyNom, int NbVotes);

    public record CandidatValidationDto(StatutCandidat Statut);
}