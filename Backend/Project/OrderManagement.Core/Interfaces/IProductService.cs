using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IProductService
    {
        Task<IEnumerable<ProductDto>> GetAllAsync();
        Task<ProductDto> GetByIdAsync(int id);
        Task<ProductDto> CreateAsync(CreateProductDto dto);
        Task<bool> UpdateAsync(int id, CreateProductDto dto);
        Task<bool> ToggleActiveStatusAsync(int id);
        Task<IEnumerable<ProductStockDto>> GetProductsWithStockAsync();
    }
}