using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IAuthService
    {
        Task<(bool IsSuccess, string Message)> RegisterAsync(RegisterDto dto);
        Task<(bool IsSuccess, string Token, string Message)> LoginAsync(LoginDto dto);
    }
}