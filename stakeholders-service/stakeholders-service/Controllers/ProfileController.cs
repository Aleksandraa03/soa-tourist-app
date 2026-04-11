using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using stakeholders_service.DTOs;
using stakeholders_service.Services;

namespace stakeholders_service.Controllers;

[ApiController]
[Route("stakeholders/profile")]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _profileService;

    public ProfileController(IProfileService profileService)
    {
        _profileService = profileService;
    }

    [HttpGet("{userId:int}")]
    public IActionResult GetProfile(int userId)
    {
        var profile = _profileService.GetProfile(userId);

        if (profile == null)
            return NotFound();

        return Ok(profile);
    }

    [Authorize]
    [HttpPut("{userId:int}")]
    public IActionResult UpdateProfile(int userId, [FromBody] UpdateProfileDto dto)
    {
        var claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(claimValue, out var loggedUserId))
            return Unauthorized();

        if (loggedUserId != userId)
            return Forbid();

        try
        {
            var updated = _profileService.UpdateProfile(userId, dto);
            return Ok(updated);
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }
}