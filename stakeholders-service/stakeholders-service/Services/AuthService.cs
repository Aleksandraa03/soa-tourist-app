using stakeholders_service.Data;
using stakeholders_service.DTOs;
using stakeholders_service.Models;
using BCrypt.Net;

namespace stakeholders_service.Services
{
    public class AuthService: IAuthService
    {
        private readonly AppDbContext _context;

        public AuthService(AppDbContext context)
        {
            _context = context;
        }

        public UserResponseDto Register(RegisterDto dto)
        {
            
            if (_context.Users.Any(u => u.Username == dto.Username))
            {
                throw new Exception("Username already exists");
            }

            
            if (_context.Users.Any(u => u.Email == dto.Email))
            {
                throw new Exception("Email already exists");
            }

            
            if (!Enum.TryParse<UserRole>(dto.Role, true, out var role))
            {
                throw new Exception("Invalid role");
            }

           
            if (role == UserRole.Administrator)
            {
                throw new Exception("Cannot register as admin");
            }

            
            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                Role = role,
                PasswordHash = HashPassword(dto.Password)
            };

            
            var profile = new Profile
            {
                User = user,
                FirstName = "",
                LastName = "",
                Biography = ""
            };

            user.Profile = profile;

            
            _context.Users.Add(user);
            _context.SaveChanges();

            return new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role.ToString()
            };
        }

        private string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }
    }
}
