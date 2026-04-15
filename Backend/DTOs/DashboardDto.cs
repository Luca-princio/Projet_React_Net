using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── DASHBOARD ──
    public record DashboardDto(
        int TotalCitoyens, int TotalCINValides, int DemandesEnAttente,
        int TotalVotants, double TauxParticipation,
        IEnumerable<ResultatCandidatDto> ResultatsParCandidat,
        IEnumerable<StatFokontanyDto> StatsFokontany);

    public record StatFokontanyDto(string Fokontany, int NbCitoyens, int NbVotants);
}