using Microsoft.EntityFrameworkCore;
using VoteFokontany.Models;

namespace VoteFokontany.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options) { }

        public DbSet<Utilisateur> Utilisateurs => Set<Utilisateur>();
        public DbSet<Citoyen> Citoyens => Set<Citoyen>();
        public DbSet<Fokontany> Fokontanys => Set<Fokontany>();
        public DbSet<DemandesCIN> DemandesCIN => Set<DemandesCIN>();
        public DbSet<Election> Elections => Set<Election>();
        public DbSet<Candidat> Candidats => Set<Candidat>();
        public DbSet<Vote> Votes => Set<Vote>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ── Citoyen ──
            modelBuilder.Entity<Citoyen>()
                .HasOne(c => c.Utilisateur)
                .WithOne(u => u.Citoyen)
                .HasForeignKey<Citoyen>(c => c.UtilisateurId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Citoyen>()
                .HasOne(c => c.Fokontany)
                .WithMany(f => f.Citoyens)
                .HasForeignKey(c => c.FokontanyId)
                .OnDelete(DeleteBehavior.Restrict);

            // ── Vote : empêcher le double vote ──
            modelBuilder.Entity<Vote>()
                .HasIndex(v => new { v.CitoyenId, v.ElectionId })
                .IsUnique();

            modelBuilder.Entity<Vote>()
                .HasOne(v => v.Citoyen)
                .WithMany(c => c.Votes)
                .HasForeignKey(v => v.CitoyenId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Vote>()
                .HasOne(v => v.Election)
                .WithMany(e => e.Votes)
                .HasForeignKey(v => v.ElectionId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Vote>()
                .HasOne(v => v.Candidat)
                .WithMany(c => c.Votes)
                .HasForeignKey(v => v.CandidatId)
                .OnDelete(DeleteBehavior.Restrict);

            // ── Candidat ──
            modelBuilder.Entity<Candidat>()
                .HasOne(c => c.Election)
                .WithMany(e => e.Candidats)
                .HasForeignKey(c => c.ElectionId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Candidat>()
                .HasOne(c => c.Fokontany)
                .WithMany(f => f.Candidats)
                .HasForeignKey(c => c.FokontanyId)
                .OnDelete(DeleteBehavior.Restrict);

            // ── Seed Fokontany ──
            modelBuilder.Entity<Fokontany>().HasData(
                new Fokontany { Id = 1, Nom = "Ankadifotsy", Commune = "Antananarivo" },
                new Fokontany { Id = 2, Nom = "Ambohimiandra", Commune = "Antananarivo" },
                new Fokontany { Id = 3, Nom = "Ankorondrano", Commune = "Antananarivo" },
                new Fokontany { Id = 4, Nom = "Andoharanofotsy", Commune = "Antananarivo" },
                new Fokontany { Id = 5, Nom = "Anosibe", Commune = "Antananarivo" },
                new Fokontany { Id = 6, Nom = "Ankadimbahoaka", Commune = "Antananarivo" },
                new Fokontany { Id = 7, Nom = "Anosizato", Commune = "Antananarivo" },
                new Fokontany { Id = 8, Nom = "Ankadivato", Commune = "Antananarivo" },
                new Fokontany { Id = 9, Nom = "Ankadikely", Commune = "Antananarivo" },
                new Fokontany { Id = 10, Nom = "Ankadikely Ilafy", Commune = "Antananarivo" }
            );
            // ── Seed Admin ──
            modelBuilder.Entity<Utilisateur>().HasData(new Utilisateur
            {
                Id = 1,
                Email = "admin@votefokontany.mg",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@1234"),
                Role = RoleUtilisateur.Admin,
                IsVerified = true,
                CreatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            });
        }
    }
}