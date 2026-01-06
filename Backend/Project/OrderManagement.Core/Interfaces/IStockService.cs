using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IStockService
    {
        Task<IEnumerable<StockDto>> GetStockByProductAsync(int productId);
        Task<IEnumerable<StockDto>> GetStockByWarehouseAsync(int warehouseId);

        Task<StockDto> AddStockAsync(StockUpdateDto dto); 
        Task<bool> RemoveStockAsync(StockUpdateDto dto); 
    }
}