using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // DEMANDE CIN
    // ──────────────────────────────────────────
    public enum StatutDemande { EnAttente, Approuvee, Rejetee }

    public class DemandesCIN
    {
        public int Id { get; set; }
        public int CitoyenId { get; set; }
        public Citoyen Citoyen { get; set; } = null!;
        public StatutDemande Statut { get; set; } = StatutDemande.EnAttente;
        public string? Commentaire { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? TraiteeAt { get; set; }
    }
}