using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // ELECTION
    // ──────────────────────────────────────────
    public class Election
    {
        public int Id { get; set; }
        [Required, MaxLength(200)]
        public string Titre { get; set; } = string.Empty;
        public DateTime DateScrutin { get; set; }
        public bool IsActive { get; set; } = false;

        public int FokontanyId { get; set; }
        public Fokontany Fokontany { get; set; } = null!;

        public ICollection<Candidat> Candidats { get; set; } = new List<Candidat>();
        public ICollection<Vote> Votes { get; set; } = new List<Vote>();
    }
}