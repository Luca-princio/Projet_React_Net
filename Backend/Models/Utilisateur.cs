using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VoteFokontany.Models
{
    // ──────────────────────────────────────────
    // UTILISATEUR (AUTH)
    // ──────────────────────────────────────────
    public enum RoleUtilisateur { Admin, Agent, Electeur }

    public class Utilisateur
    {
        public int Id { get; set; }
        [Required, MaxLength(100)]
        public string Email { get; set; } = string.Empty;
        [Required]
        public string PasswordHash { get; set; } = string.Empty;
        public RoleUtilisateur Role { get; set; } = RoleUtilisateur.Electeur;
        public string? OtpCode { get; set; }
        public DateTime? OtpExpiry { get; set; }
        public bool IsVerified { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public Citoyen? Citoyen { get; set; }
    }
}