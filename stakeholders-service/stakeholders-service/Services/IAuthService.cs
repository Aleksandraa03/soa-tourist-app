using stakeholders_service.DTOs;
using stakeholders_service.Models;

namespace stakeholders_service.Services
{
    public interface IAuthService
    {
        UserResponseDto Register(RegisterDto dto);
        LoginResponseDto Login(LoginDto loginDto);
    }
}
