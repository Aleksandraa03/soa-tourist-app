using stakeholders_service.Models;

namespace stakeholders_service.Services
{
    public interface IJwtService
    {
        string GenerateToken(User user);
    }
}
