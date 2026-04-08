using stakeholders_service.DTOs;

namespace stakeholders_service.Services
{
    public interface IUserService
    {
        List<UserListDto> GetAllUsers();
        bool BlockUser(int id);
    }
}
