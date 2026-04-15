using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // CITOYEN
    // ──────────────────────────────────────────
    public enum StatutCIN { EnAttente, Valide, Rejete }

    public class Citoyen
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string Nom { get; set; } = string.Empty;
        [Required, MaxLength(100)]
        public string Prenom { get; set; } = string.Empty;
        public DateTime DateNaissance { get; set; }
        [MaxLength(20)]
        public string? NumCIN { get; set; }
        public StatutCIN StatutCIN { get; set; } = StatutCIN.EnAttente;
        public string? QRCode { get; set; }
        public string? PhotoUrl { get; set; }

        public int FokontanyId { get; set; }
        public Fokontany Fokontany { get; set; } = null!;

        public int UtilisateurId { get; set; }
        public Utilisateur Utilisateur { get; set; } = null!;

        public ICollection<DemandesCIN> DemandesCIN { get; set; } = new List<DemandesCIN>();
        public ICollection<Vote> Votes { get; set; } = new List<Vote>();
    }
}