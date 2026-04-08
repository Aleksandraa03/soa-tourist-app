using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using stakeholders_service.Services;

namespace stakeholders_service.Controllers
{
   
        [ApiController]
        [Route("api/users")]
        public class UsersController : ControllerBase
        {
            private readonly IUserService _userService;

            public UsersController(IUserService userService)
            {
                _userService = userService;
            }

            [Authorize(Roles = "Administrator")]
            [HttpGet]
            public IActionResult GetAllUsers()
            {
                var users = _userService.GetAllUsers();
                return Ok(users);
            }


            [Authorize(Roles = "Administrator")]
            [HttpPut("block/{id}")]
            public IActionResult BlockUser(int id)
            {
                var success = _userService.BlockUser(id);

                if (!success)
                    return NotFound();

                return Ok("User blocked");
            }

    }
}
