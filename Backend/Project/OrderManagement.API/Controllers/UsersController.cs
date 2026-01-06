using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Interfaces;

namespace OrderManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserListDto>>> GetAllUsers()
        {
            return Ok(await _userService.GetAllUsersAsync());
        }

        [HttpPut("{id}/role")]
        public async Task<IActionResult> ChangeRole(string id, [FromBody] ChangeRoleDto dto)
        {
            var success = await _userService.ChangeUserRoleAsync(id, dto.Role);

            if (!success)
            {
                return BadRequest("Failed to update role. Check if User ID is correct and Role exists.");
            }

            return Ok(new { message = $"User role successfully updated to {dto.Role}" });
        }

        [HttpPost("users/{userId}/deactivate")]
        public async Task<IActionResult> DeactivateUser(string userId)
        {
            var result = await _userService.DeactivateUserAsync(userId);
            if (!result)
            {
                return BadRequest("Failed to deactivate user.");
            }
            return Ok(new { message = "User account deactivated successfully." });
        }

        [HttpPost("users/{userId}/reactivate")]
        public async Task<IActionResult> ReactivateUser(string userId)
        {
            var result = await _userService.ReactivateUserAsync(userId);
            if (!result)
            {
                return BadRequest("Failed to reactivate user.");
            }
            return Ok(new { message = "User account reactivated successfully." });
        }
    }
}