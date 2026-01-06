using OrderManagement.Core.DTOs;

namespace OrderManagement.Core.Interfaces
{
    public interface IFulfillmentService
    {
        Task<IEnumerable<OrderDto>> GetPendingOrdersAsync();
        Task<IEnumerable<EligibleWarehouseDto>> GetEligibleWarehousesAsync(int orderId);
        Task<bool> AssignOrderToWarehouseAsync(int orderId, int warehouseId);
        Task<bool> UpdateStatusToPackedAsync(int orderId);
        Task<bool> DispatchOrderAsync(int orderId);
        Task<bool> AutoAssignOrderAsync(int id);
        Task<bool> RejectOrderAsync(int id, string reason);
        Task<bool> CancelOrderAsync(int id, string userId);
        Task<bool> UpdateStatusToDeliveredAsync(int orderId);
    }
}