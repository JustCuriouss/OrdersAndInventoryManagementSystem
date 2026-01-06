using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;

namespace OrderManagement.Core.Interfaces
{
    public interface IOrderService
    {
        Task<OrderDto> CreateOrderForUserAsync(string userId, CreateCustomerOrderDto dto);
        Task<OrderDto> CreateOrderForGuestAsync(CreateGuestOrderDto dto);
        Task<OrderDto> GetOrderByIdAsync(int orderId);
        Task<IEnumerable<SalesReportDto>> GetSalesReportAsync(DateTime startDate, DateTime endDate, int? productId);
        Task<IEnumerable<TopSellingProductDto>> GetTopSellingProductsAsync(int topN);
        Task<IEnumerable<OrderDto>> GetMyOrdersAsync(string userId);
        Task<IEnumerable<OrderDto>> GetAllOrdersAsync();
        Task<bool> UpdateOrderStatusAsync(int orderId, OrderStatus status);

        Task<IEnumerable<InventoryValueDto>> GetStockValueByCategoryAsync();
        Task<FulfillmentStatsDto> GetFulfillmentStatsAsync();
    }
}