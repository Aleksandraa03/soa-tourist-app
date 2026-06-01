using stakeholders_service.DTOs;

namespace stakeholders_service.Services;

public interface IProfileService
{
    ProfileDto? GetProfile(int userId);
    ProfileDto UpdateProfile(int userId, UpdateProfileDto dto);

    TouristPositionDto? GetPosition(int userId);
    TouristPositionDto UpdatePosition(int userId, TouristPositionDto dto);

    ProfileDto ChangeReputation(int userId, int delta);
}