using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace VoteFokontany.Migrations
{
    /// <inheritdoc />
    public partial class Init : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Utilisateurs",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$OF60q23chT/PTQfxFI/OFucoaHDaKdFL.DwCdUCTGPSKdrfqeHgCe");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Utilisateurs",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$EBCxeovXCO7e/Fow0kfnYe7H/99mr7FqR6hnHTMfYICobECrInFXW");
        }
    }
}
