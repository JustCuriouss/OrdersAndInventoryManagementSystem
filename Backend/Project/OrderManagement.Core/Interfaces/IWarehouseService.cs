using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IWarehouseService
    {
        Task<IEnumerable<WarehouseDto>> GetAllAsync();
        Task<WarehouseDto> GetByIdAsync(int id);
        Task<WarehouseDto> CreateAsync(CreateWarehouseDto dto);
        Task<bool> UpdateAsync(int id, CreateWarehouseDto dto);
        Task<bool> DeleteAsync(int id);
    }
}