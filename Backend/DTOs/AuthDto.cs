using VoteFokontany.Models;

namespace VoteFokontany.DTOs
{
    // ── AUTH ──
    public record RegisterDto(string Email, string Password);
    public record LoginDto(string Email, string Password);
    public record VerifyOtpDto(string Email, string Otp);
    public record AuthResponseDto(string Token, string Role, int UserId);
}