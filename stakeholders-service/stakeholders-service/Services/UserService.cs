using stakeholders_service.Data;
using stakeholders_service.DTOs;

namespace stakeholders_service.Services
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;

        public UserService(AppDbContext context)
        {
            _context = context;
        }

        public List<UserListDto> GetAllUsers()
        {
            return _context.Users
                .Select(user => new UserListDto
                {
                    Id = user.Id,
                    Username = user.Username,
                    Email = user.Email,
                    Role = user.Role.ToString(),
                    IsBlocked = user.IsBlocked
                })
                .ToList();
        }

        public bool BlockUser(int id)
        {
            var user = _context.Users.FirstOrDefault(u => u.Id == id);

            if (user == null)
                return false;

            if (user.Role.ToString() == "Administrator")
                return false;

            user.IsBlocked = true;
            _context.SaveChanges();

            return true;
        }
    }
}
