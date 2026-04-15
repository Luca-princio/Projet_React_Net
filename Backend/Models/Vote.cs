using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // VOTE
    // ──────────────────────────────────────────
    public class Vote
    {
        public int Id { get; set; }
        public int CitoyenId { get; set; }
        public Citoyen Citoyen { get; set; } = null!;

        public int ElectionId { get; set; }
        public Election Election { get; set; } = null!;

        public int CandidatId { get; set; }
        public Candidat Candidat { get; set; } = null!;

        public DateTime VoteAt { get; set; } = DateTime.UtcNow;
        // Anonymat: on stocke le hash du CitoyenId, pas l'ID direct en prod
        public string? VoteHash { get; set; }
    }
}
