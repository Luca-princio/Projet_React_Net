using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VoteFokontany.Data;
using VoteFokontany.DTOs;
using VoteFokontany.Models;

namespace VoteFokontany.Controllers
{
    // ═══════════════════════════════════════
    // DEMANDES CIN
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/requests")]
    [Authorize]
    public class DemandeController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public DemandeController(ApplicationDbContext db) => _db = db;

        [HttpPost]
        public async Task<IActionResult> Create(DemandeCreateDto dto)
        {
            if (await _db.DemandesCIN.AnyAsync(d =>
                d.CitoyenId == dto.CitoyenId && d.Statut == StatutDemande.EnAttente))
                return BadRequest(new { message = "Une demande est déjà en attente." });

            var demande = new DemandesCIN { CitoyenId = dto.CitoyenId };
            _db.DemandesCIN.Add(demande);
            await _db.SaveChangesAsync();
            return Ok(demande.Id);
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetAll()
        {
            var list = await _db.DemandesCIN
                .Include(d => d.Citoyen)
                .Select(d => new DemandeResponseDto(
                    d.Id, d.CitoyenId,
                    d.Citoyen.Nom + " " + d.Citoyen.Prenom,
                    d.Statut, d.Commentaire, d.CreatedAt, d.TraiteeAt))
                .ToListAsync();
            return Ok(list);
        }

        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> UpdateStatus(int id, DemandeStatusDto dto)
        {
            var d = await _db.DemandesCIN.Include(x => x.Citoyen).FirstOrDefaultAsync(x => x.Id == id);
            if (d == null) return NotFound();

            d.Statut = dto.Statut;
            d.Commentaire = dto.Commentaire;
            d.TraiteeAt = DateTime.UtcNow;

            if (dto.Statut == StatutDemande.Approuvee)
                d.Citoyen.StatutCIN = StatutCIN.Valide;
            else if (dto.Statut == StatutDemande.Rejetee)
                d.Citoyen.StatutCIN = StatutCIN.Rejete;

            await _db.SaveChangesAsync();
            return NoContent();
        }
    }

    // ═══════════════════════════════════════
    // ELECTIONS
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/elections")]
    [Authorize]
    public class ElectionController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public ElectionController(ApplicationDbContext db) => _db = db;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _db.Elections
                .Include(e => e.Fokontany)
                .Include(e => e.Candidats)
                .Include(e => e.Votes)
                .Select(e => new ElectionResponseDto(
                    e.Id, e.Titre, e.DateScrutin, e.IsActive,
                    e.Fokontany.Nom, e.Candidats.Count, e.Votes.Count))
                .ToListAsync();
            return Ok(list);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(ElectionCreateDto dto)
        {
            var election = new Election
            {
                Titre = dto.Titre,
                DateScrutin = dto.DateScrutin,
                FokontanyId = dto.FokontanyId
            };
            _db.Elections.Add(election);
            await _db.SaveChangesAsync();
            return Ok(election.Id);
        }

        [HttpPut("{id}/toggle")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Toggle(int id, ElectionToggleDto dto)
        {
            var e = await _db.Elections.FindAsync(id);
            if (e == null) return NotFound();
            e.IsActive = dto.IsActive;
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }

    // ═══════════════════════════════════════
    // CANDIDATS
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/candidates")]
    [Authorize]
    public class CandidatController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IWebHostEnvironment _env;

        public CandidatController(ApplicationDbContext db, IWebHostEnvironment env)
        {
            _db = db; _env = env;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? electionId)
        {
            var query = _db.Candidats
                .Include(c => c.Fokontany)
                .Include(c => c.Votes)
                .AsQueryable();

            if (electionId.HasValue)
                query = query.Where(c => c.ElectionId == electionId.Value);

            var list = await query
                .Select(c => new CandidatResponseDto(
                    c.Id, c.Nom, c.Prenom, c.Programme, c.PhotoUrl,
                    c.Statut, c.Fokontany.Nom, c.Votes.Count))
                .ToListAsync();

            return Ok(list);
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> Create(CandidatCreateDto dto)
        {
            var candidat = new Candidat
            {
                Nom = dto.Nom,
                Prenom = dto.Prenom,
                Programme = dto.Programme,
                ElectionId = dto.ElectionId,
                FokontanyId = dto.FokontanyId
            };
            _db.Candidats.Add(candidat);
            await _db.SaveChangesAsync();
            return Ok(candidat.Id);
        }

        [HttpPut("{id}/validate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Validate(int id, [FromBody] CandidatValidationDto dto)
        {
            var c = await _db.Candidats.FindAsync(id);
            if (c == null) return NotFound();
            c.Statut = dto.Statut;
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPost("{id}/photo")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> UploadPhoto(int id, IFormFile file)
        {
            var c = await _db.Candidats.FindAsync(id);
            if (c == null) return NotFound();

            var uploads = Path.Combine(_env.WebRootPath, "uploads", "candidats");
            Directory.CreateDirectory(uploads);
            var fileName = $"{id}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var path = Path.Combine(uploads, fileName);

            using var stream = System.IO.File.Create(path);
            await file.CopyToAsync(stream);

            c.PhotoUrl = $"/uploads/candidats/{fileName}";
            await _db.SaveChangesAsync();
            return Ok(new { photoUrl = c.PhotoUrl });
        }
    }

    // ═══════════════════════════════════════
    // VOTE
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/vote")]
    [Authorize]
    public class VoteController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public VoteController(ApplicationDbContext db) => _db = db;

        [HttpPost]
        public async Task<IActionResult> Voter(VoteDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            if (!User.IsInRole("Electeur"))
                return BadRequest(new { message = "Seuls les comptes électeurs peuvent voter." });

            // Récupérer le citoyen lié à l'utilisateur
            var citoyen = await _db.Citoyens
                .FirstOrDefaultAsync(c => c.UtilisateurId == userId);
            if (citoyen == null)
                return BadRequest(new
                {
                    message = "Profil citoyen introuvable pour ce compte. Créez d'abord le citoyen lié à cet utilisateur."
                });

            // Vérifier éligibilité
            if (citoyen.StatutCIN != StatutCIN.Valide)
                return BadRequest(new { message = "CIN non validée." });

            // Vérifier l'élection active
            var election = await _db.Elections.FindAsync(dto.ElectionId);
            if (election == null || !election.IsActive)
                return BadRequest(new { message = "Élection non active." });

            // Vérifier que le citoyen est du bon Fokontany
            if (citoyen.FokontanyId != election.FokontanyId)
                return BadRequest(new
                {
                    message = "Ce citoyen n'appartient pas au fokontany de cette élection."
                });

            // Vérifier double vote
            if (await _db.Votes.AnyAsync(v => v.CitoyenId == citoyen.Id && v.ElectionId == dto.ElectionId))
                return BadRequest(new { message = "Vous avez déjà voté." });

            // Enregistrer le vote
            var hash = Convert.ToBase64String(
                System.Security.Cryptography.SHA256.HashData(
                    System.Text.Encoding.UTF8.GetBytes($"{citoyen.Id}-{dto.ElectionId}-{Guid.NewGuid()}")));

            var vote = new Vote
            {
                CitoyenId = citoyen.Id,
                ElectionId = dto.ElectionId,
                CandidatId = dto.CandidatId,
                VoteHash = hash
            };

            _db.Votes.Add(vote);
            await _db.SaveChangesAsync();

            return Ok(new { message = "Vote enregistré avec succès.", hash });
        }

        [HttpGet("results")]
        public async Task<IActionResult> GetResults([FromQuery] int electionId)
        {
            var election = await _db.Elections
                .Include(e => e.Candidats).ThenInclude(c => c.Votes)
                .Include(e => e.Votes)
                .FirstOrDefaultAsync(e => e.Id == electionId);

            if (election == null) return NotFound();

            var total = election.Votes.Count;
            var totalElecteurs = await _db.Citoyens
                .CountAsync(c => c.FokontanyId == election.FokontanyId && c.StatutCIN == StatutCIN.Valide);

            var resultats = election.Candidats.Select(c => new ResultatCandidatDto(
                c.Id, $"{c.Prenom} {c.Nom}", c.PhotoUrl,
                c.Votes.Count,
                total == 0 ? 0 : Math.Round((double)c.Votes.Count / total * 100, 1)));

            return Ok(new ResultatElectionDto(
                election.Id, election.Titre, total, totalElecteurs,
                totalElecteurs == 0 ? 0 : Math.Round((double)total / totalElecteurs * 100, 1),
                resultats));
        }
    }

    // ═══════════════════════════════════════
    // DASHBOARD
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/dashboard")]
    [Authorize(Roles = "Admin,Agent")]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public DashboardController(ApplicationDbContext db) => _db = db;

        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var totalCitoyens = await _db.Citoyens.CountAsync();
            var totalCIN = await _db.Citoyens.CountAsync(c => c.StatutCIN == StatutCIN.Valide);
            var demandesAttente = await _db.DemandesCIN.CountAsync(d => d.Statut == StatutDemande.EnAttente);
            var totalVotants = await _db.Votes.Select(v => v.CitoyenId).Distinct().CountAsync();

            var resultats = await _db.Candidats
                .Include(c => c.Votes)
                .Select(c => new ResultatCandidatDto(
                    c.Id, $"{c.Prenom} {c.Nom}", c.PhotoUrl,
                    c.Votes.Count, 0))
                .ToListAsync();

            // 1. Charger les fokontany depuis la DB
            var fokontanys = await _db.Fokontanys
                .Select(f => new
                {
                    f.Id,
                    f.Nom,
                    TotalCitoyens = f.Citoyens.Count
                })
                .ToListAsync();

            // 2. Charger les votes groupés
            var votesParFok = await _db.Votes
                .Select(v => new
                {
                    v.CitoyenId,
                    v.Citoyen.FokontanyId
                })
                .Distinct()
                .GroupBy(v => v.FokontanyId)
                .Select(g => new
                {
                    FokontanyId = g.Key,
                    Total = g.Count()
                })
                .ToListAsync();

            // 3. FAIRE LA COMBINAISON EN MÉMOIRE (IMPORTANT)
            var statsFok = fokontanys
                .Select(f => new StatFokontanyDto(
                    f.Nom,
                    f.TotalCitoyens,
                    votesParFok
                        .Where(v => v.FokontanyId == f.Id)
                        .Select(v => v.Total)
                        .FirstOrDefault()
                ))
                .ToList();

            var taux = totalCIN == 0 ? 0 : Math.Round((double)totalVotants / totalCIN * 100, 1);

            return Ok(new DashboardDto(
                totalCitoyens, totalCIN, demandesAttente,
                totalVotants, taux, resultats, statsFok));
        }
    }

    // ═══════════════════════════════════════
    // VERIFICATION QR
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/verify")]
    public class VerifyController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public VerifyController(ApplicationDbContext db) => _db = db;

        [HttpGet("{qrCode}")]
        public async Task<IActionResult> Verify(string qrCode)
        {
            var citoyen = await _db.Citoyens
                .Include(c => c.Fokontany)
                .FirstOrDefaultAsync(c => c.QRCode == qrCode);

            if (citoyen == null)
                return NotFound(new { valid = false });

            return Ok(new
            {
                valid = true,
                nom = citoyen.Nom,
                prenom = citoyen.Prenom,
                fokontany = citoyen.Fokontany.Nom,
                statutCIN = citoyen.StatutCIN.ToString()
            });
        }
    }

    // ═══════════════════════════════════════
    // FOKONTANY
    // ═══════════════════════════════════════
    [ApiController]
    [Route("api/fokontany")]
    [Authorize]
    public class FokontanyController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        public FokontanyController(ApplicationDbContext db) => _db = db;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _db.Fokontanys
                .Select(f => new { f.Id, f.Nom, f.Commune })
                .ToListAsync();
            return Ok(list);
        }
    }
}
