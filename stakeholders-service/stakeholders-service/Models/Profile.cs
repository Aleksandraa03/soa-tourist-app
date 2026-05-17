namespace stakeholders_service.Models
{
    public class Profile
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        public User User { get; set; }

        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string? ProfilePicture { get; set; }
        public string? Biography { get; set; }
        public string? Motto { get; set; }

        // Position Simulator variables
        public double? Latitude { get; set; }
        public double? Longitude { get; set; }
    }
}