using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IUserService
    {
        Task<IEnumerable<UserListDto>> GetAllUsersAsync();

        Task<bool> ChangeUserRoleAsync(string userId, string newRole);
        Task<bool> DeactivateUserAsync(string userId);
        Task<bool> ReactivateUserAsync(string userId);
    }
}