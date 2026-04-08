using stakeholders_service.Data;
using stakeholders_service.DTOs;
using stakeholders_service.Models;
using BCrypt.Net;

namespace stakeholders_service.Services
{
    public class AuthService: IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IJwtService _jwtService;


        public AuthService(AppDbContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;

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

        public LoginResponseDto Login(LoginDto dto) {

            var user = _context.Users.FirstOrDefault(u =>u.Username == dto.UsernameOrEmail || u.Email == dto.UsernameOrEmail);
            if (user == null)
            {
                throw new Exception("Invalid username/email or password.");
            }

            if (user.IsBlocked)
            {
                throw new Exception("User is blocked");
            }


            if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                throw new Exception("Invalid username/email or password.");
            }

            var token = _jwtService.GenerateToken(user);

            return new LoginResponseDto
            {
                Token = token,
                Username = user.Username,
                Role = user.Role.ToString()
            };

        }

        private string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }
    }
}
