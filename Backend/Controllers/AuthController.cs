using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using VoteFokontany.Data;
using VoteFokontany.DTOs;
using VoteFokontany.Models;
using VoteFokontany.Services;

namespace VoteFokontany.Controllers
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _db;
        private readonly JwtService _jwt;

        public AuthController(ApplicationDbContext db, JwtService jwt)
        {
            _db = db; _jwt = jwt;
        }

        // POST /api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            if (await _db.Utilisateurs.AnyAsync(u => u.Email == dto.Email))
                return BadRequest(new { message = "Email déjà utilisé." });

            var user = new Utilisateur
            {
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                Role = RoleUtilisateur.Electeur,
                OtpCode = GenerateOtp(),
                OtpExpiry = DateTime.UtcNow.AddMinutes(10)
            };

            _db.Utilisateurs.Add(user);
            await _db.SaveChangesAsync();

            // En production : envoyer l'OTP par email/SMS
            return Ok(new { message = "Inscription réussie. OTP envoyé.", otp = user.OtpCode });
        }

        // POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var user = await _db.Utilisateurs.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Unauthorized(new { message = "Identifiants incorrects." });

            if (!user.IsVerified)
                return Unauthorized(new { message = "Compte non vérifié. Vérifiez votre OTP." });

            var token = _jwt.GenerateToken(user);
            return Ok(new AuthResponseDto(token, user.Role.ToString(), user.Id));
        }

        // POST /api/auth/verify-otp
        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp(VerifyOtpDto dto)
        {
            var user = await _db.Utilisateurs.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null)
                return NotFound(new { message = "Utilisateur introuvable." });

            if (user.OtpCode != dto.Otp || user.OtpExpiry < DateTime.UtcNow)
                return BadRequest(new { message = "OTP invalide ou expiré." });

            user.IsVerified = true;
            user.OtpCode = null;
            user.OtpExpiry = null;
            await _db.SaveChangesAsync();

            var token = _jwt.GenerateToken(user);
            return Ok(new AuthResponseDto(token, user.Role.ToString(), user.Id));
        }

        // GET /api/auth/users
        [HttpGet("users")]
        [Authorize(Roles = "Admin,Agent")]
        public async Task<IActionResult> GetEligibleUsers()
        {
            var users = await _db.Utilisateurs
                .Where(u => u.Role == RoleUtilisateur.Electeur)
                .Where(u => !_db.Citoyens.Any(c => c.UtilisateurId == u.Id))
                .Select(u => new { u.Id, u.Email })
                .ToListAsync();
            return Ok(users);
        }

        private static string GenerateOtp() =>
            new Random().Next(100000, 999999).ToString();
    }
}