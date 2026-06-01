using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace stakeholders_service.Migrations
{
    /// <inheritdoc />
    public partial class AddProfileReputation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Reputation",
                table: "Profiles",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Reputation",
                table: "Profiles");
        }
    }
}
