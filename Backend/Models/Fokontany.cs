using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // FOKONTANY
    // ──────────────────────────────────────────
    public class Fokontany
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string Nom { get; set; } = string.Empty;
        [MaxLength(200)]
        public string? Commune { get; set; }

        public ICollection<Citoyen> Citoyens { get; set; } = new List<Citoyen>();
        public ICollection<Election> Elections { get; set; } = new List<Election>();
        public ICollection<Candidat> Candidats { get; set; } = new List<Candidat>();
    }
}