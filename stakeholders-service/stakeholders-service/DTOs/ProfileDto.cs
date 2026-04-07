namespace stakeholders_service.DTOs;

public class ProfileDto
{
    public int UserId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? ProfilePicture { get; set; }
    public string? Biography { get; set; }
    public string? Motto { get; set; }
}