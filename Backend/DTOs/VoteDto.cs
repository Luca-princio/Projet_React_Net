using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── VOTE ──
    public record VoteDto(int ElectionId, int CandidatId);

    public record ResultatCandidatDto(
        int CandidatId, string NomComplet, string? PhotoUrl,
        int NbVotes, double Pourcentage);

    public record ResultatElectionDto(
        int ElectionId, string Titre, int TotalVotants,
        int TotalElecteurs, double TauxParticipation,
        IEnumerable<ResultatCandidatDto> Resultats);
}