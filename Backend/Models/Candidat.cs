using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // CANDIDAT
    // ──────────────────────────────────────────
    public enum StatutCandidat { EnAttente, Valide, Rejete }

    public class Candidat
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string Nom { get; set; } = string.Empty;
        [Required, MaxLength(100)]
        public string Prenom { get; set; } = string.Empty;
        [MaxLength(1000)]
        public string? Programme { get; set; }
        public string? PhotoUrl { get; set; }
        public StatutCandidat Statut { get; set; } = StatutCandidat.EnAttente;

        public int ElectionId { get; set; }
        public Election Election { get; set; } = null!;

        public int FokontanyId { get; set; }
        public Fokontany Fokontany { get; set; } = null!;

        public ICollection<Vote> Votes { get; set; } = new List<Vote>();
    }
}