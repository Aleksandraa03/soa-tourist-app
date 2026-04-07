using stakeholders_service.DTOs;

namespace stakeholders_service.Services;

public interface IProfileService
{
    ProfileDto? GetProfile(int userId);
    ProfileDto UpdateProfile(int userId, UpdateProfileDto dto);
}