using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── ELECTION ──
    public record ElectionCreateDto(string Titre, DateTime DateScrutin, int FokontanyId);
    public record ElectionToggleDto(bool IsActive);

    public record ElectionResponseDto(
        int Id, string Titre, DateTime DateScrutin,
        bool IsActive, string FokontanyNom, int NbCandidats, int NbVotes);
}