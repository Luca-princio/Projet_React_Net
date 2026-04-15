using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using VoteFokontany.Data;
using VoteFokontany.DTOs;
using VoteFokontany.Models;

namespace VoteFokontany.Controllers
{
    [ApiController]
    [Route("api/citizens")]
    [Authorize]
    public class CitoyenController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly IWebHostEnvironment _env;

        public CitoyenController(ApplicationDbContext db, IWebHostEnvironment env)
        {
            _db = db; _env = env;
        }

        // GET /api/citizens
        [HttpGet]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetAll()
        {
            var list = await _db.Citoyens
                .Include(c => c.Fokontany)
                .Select(c => new CitoyenResponseDto(
                    c.Id, c.Nom, c.Prenom, c.DateNaissance,
                    c.NumCIN, c.StatutCIN, c.QRCode, c.PhotoUrl,
                    c.Fokontany.Nom))
                .ToListAsync();
            return Ok(list);
        }

        // POST /api/citizens
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create(CitoyenCreateDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var isAdminOrAgent = User.IsInRole("Admin") || User.IsInRole("Agent");
            var targetUserId = dto.UtilisateurId ?? userId;

            if (isAdminOrAgent && !dto.UtilisateurId.HasValue)
                return BadRequest(new { message = "Un compte utilisateur cible est requis pour créer ce citoyen." });

            if (dto.UtilisateurId.HasValue && !isAdminOrAgent)
                return Forbid();

            var targetUtilisateur = await _db.Utilisateurs.FindAsync(targetUserId);
            if (targetUtilisateur == null)
                return BadRequest(new { message = "Utilisateur introuvable." });

            if (await _db.Citoyens.AnyAsync(c => c.UtilisateurId == targetUserId))
                return BadRequest(new { message = "Ce compte utilisateur a déjà un profil citoyen." });

            var qrCode = Guid.NewGuid().ToString("N");

            var citoyen = new Citoyen
            {
                Nom = dto.Nom,
                Prenom = dto.Prenom,
                DateNaissance = dto.DateNaissance,
                NumCIN = dto.NumCIN,
                FokontanyId = dto.FokontanyId,
                UtilisateurId = targetUserId,
                QRCode = qrCode,
                StatutCIN = dto.NumCIN != null ? StatutCIN.Valide : StatutCIN.EnAttente
            };

            _db.Citoyens.Add(citoyen);
            await _db.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = citoyen.Id }, citoyen.Id);
        }

        // GET /api/citizens/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var c = await _db.Citoyens.Include(x => x.Fokontany).FirstOrDefaultAsync(x => x.Id == id);
            if (c == null) return NotFound();
            return Ok(new CitoyenResponseDto(
                c.Id, c.Nom, c.Prenom, c.DateNaissance,
                c.NumCIN, c.StatutCIN, c.QRCode, c.PhotoUrl, c.Fokontany.Nom));
        }

        // PUT /api/citizens/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> Update(int id, CitoyenUpdateDto dto)
        {
            var c = await _db.Citoyens.FindAsync(id);
            if (c == null) return NotFound();

            if (dto.Nom != null) c.Nom = dto.Nom;
            if (dto.Prenom != null) c.Prenom = dto.Prenom;
            if (dto.NumCIN != null) { c.NumCIN = dto.NumCIN; c.StatutCIN = StatutCIN.Valide; }
            if (dto.FokontanyId.HasValue) c.FokontanyId = dto.FokontanyId.Value;

            await _db.SaveChangesAsync();
            return NoContent();
        }

        // DELETE /api/citizens/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var c = await _db.Citoyens.FindAsync(id);
            if (c == null) return NotFound();
            _db.Citoyens.Remove(c);
            await _db.SaveChangesAsync();
            return NoContent();
        }

        // POST /api/citizens/{id}/photo
        [HttpPost("{id}/photo")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> UploadPhoto(int id, IFormFile file)
        {
            var c = await _db.Citoyens.FindAsync(id);
            if (c == null) return NotFound();

            var uploads = Path.Combine(_env.WebRootPath, "uploads", "citoyens");
            Directory.CreateDirectory(uploads);
            var fileName = $"{id}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var path = Path.Combine(uploads, fileName);

            using var stream = System.IO.File.Create(path);
            await file.CopyToAsync(stream);

            c.PhotoUrl = $"/uploads/citoyens/{fileName}";
            await _db.SaveChangesAsync();
            return Ok(new { photoUrl = c.PhotoUrl });
        }
    }
}