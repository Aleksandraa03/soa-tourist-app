using stakeholders_service.DTOs;
using stakeholders_service.Data;
using stakeholders_service.Models;

namespace stakeholders_service.Services;

public class ProfileService : IProfileService
{
    private readonly AppDbContext _db;

    public ProfileService(AppDbContext db)
    {
        _db = db;
    }

    public ProfileDto? GetProfile(int userId)
    {
        var profile = _db.Profiles.FirstOrDefault(p => p.UserId == userId);

        if (profile == null)
            return null;

        return new ProfileDto
        {
            UserId = profile.UserId,
            FirstName = profile.FirstName,
            LastName = profile.LastName,
            ProfilePicture = profile.ProfilePicture,
            Biography = profile.Biography,
            Motto = profile.Motto,
            Reputation = profile.Reputation,
            Latitude = profile.Latitude,
            Longitude = profile.Longitude
        };
    }

    public ProfileDto UpdateProfile(int userId, UpdateProfileDto dto)
    {
        var user = _db.Users.FirstOrDefault(u => u.Id == userId);

        if (user == null)
            throw new Exception("User not found.");

        var profile = _db.Profiles.FirstOrDefault(p => p.UserId == userId);

        if (profile == null)
        {
            profile = new Profile
            {
                UserId = userId
            };

            _db.Profiles.Add(profile);
        }

        profile.FirstName = dto.FirstName;
        profile.LastName = dto.LastName;
        profile.ProfilePicture = dto.ProfilePicture;
        profile.Biography = dto.Biography;
        profile.Motto = dto.Motto;

        _db.SaveChanges();

        return new ProfileDto
        {
            UserId = profile.UserId,
            FirstName = profile.FirstName,
            LastName = profile.LastName,
            ProfilePicture = profile.ProfilePicture,
            Biography = profile.Biography,
            Motto = profile.Motto,
            Reputation = profile.Reputation,
            Latitude = profile.Latitude,
            Longitude = profile.Longitude
        };
    }

    public TouristPositionDto? GetPosition(int userId)
    {
        var profile = _db.Profiles.FirstOrDefault(p => p.UserId == userId);

        if (profile == null ||
            profile.Latitude == null ||
            profile.Longitude == null)
            return null;

        return new TouristPositionDto
        {
            Latitude = profile.Latitude.Value,
            Longitude = profile.Longitude.Value
        };
    }

    public TouristPositionDto UpdatePosition(int userId, TouristPositionDto dto)
    {
        var profile = _db.Profiles.FirstOrDefault(p => p.UserId == userId);
    
        if (profile == null)
            throw new Exception("Profile not found.");
    
        profile.Latitude = dto.Latitude;
        profile.Longitude = dto.Longitude;
    
        _db.SaveChanges();
    
        return dto;
    }

    public ProfileDto ChangeReputation(int userId, int delta)
    {
        var user = _db.Users.FirstOrDefault(u => u.Id == userId);

        if (user == null)
            throw new Exception("User not found.");

        var profile = _db.Profiles.FirstOrDefault(p => p.UserId == userId);

        if (profile == null)
        {
            profile = new Profile
            {
                UserId = userId,
                FirstName = string.Empty,
                LastName = string.Empty,
                Reputation = 0
            };

            _db.Profiles.Add(profile);
        }

        profile.Reputation += delta;

        if (profile.Reputation < 0)
            profile.Reputation = 0;

        _db.SaveChanges();

        return new ProfileDto
        {
            UserId = profile.UserId,
            FirstName = profile.FirstName,
            LastName = profile.LastName,
            ProfilePicture = profile.ProfilePicture,
            Biography = profile.Biography,
            Motto = profile.Motto,
            Reputation = profile.Reputation,
            Latitude = profile.Latitude,
            Longitude = profile.Longitude
        };
    }
}