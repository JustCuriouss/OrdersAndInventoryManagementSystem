using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;
using System.Security.Claims;

namespace OrderManagement.Infrastructure.Services
{
    public class FulfillmentService : IFulfillmentService
    {
        private readonly AppDbContext _context;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IInvoiceService _invoiceService;

        public FulfillmentService(
            AppDbContext context,
            IHttpContextAccessor httpContextAccessor,
            IInvoiceService invoiceService)
        {
            _context = context;
            _httpContextAccessor = httpContextAccessor;
            _invoiceService = invoiceService;
        }

        // REFACTORED: Now accepts 'Order' object to notify both Customer and Sales Agent
        private async Task CreateStatusNotificationAsync(Order order, string status)
        {
            var notifications = new List<Notification>();

            // 1. Notify Customer (if registered)
            if (!string.IsNullOrEmpty(order.UserId))
            {
                notifications.Add(new Notification
                {
                    UserId = order.UserId,
                    Message = $"Your Order #{order.OrderId} status has been updated to: {status}",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                });
            }

            // 2. Notify Sales Agent (if assigned)
            if (!string.IsNullOrEmpty(order.SalesAgentId))
            {
                notifications.Add(new Notification
                {
                    UserId = order.SalesAgentId,
                    Message = $"Order #{order.OrderId} (Managed by you) status updated to: {status}",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                });
            }

            // 3. Batch Save
            if (notifications.Any())
            {
                _context.Notifications.AddRange(notifications);
                await _context.SaveChangesAsync();
            }
        }

        private string? GetCurrentUserId()
        {
            return _httpContextAccessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                   ?? _httpContextAccessor.HttpContext?.User?.FindFirst("UserId")?.Value;
        }

        public async Task<IEnumerable<OrderDto>> GetPendingOrdersAsync()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.OrderStatus == OrderStatus.New || o.OrderStatus == OrderStatus.Approved)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();

            return orders.Select(MapToDto);
        }

        public async Task<IEnumerable<EligibleWarehouseDto>> GetEligibleWarehousesAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null || order.OrderItems.Count == 0)
            {
                return Enumerable.Empty<EligibleWarehouseDto>();
            }

            var productIds = order.OrderItems.Select(i => i.ProductId).ToList();

            var candidateStocks = await _context.Stocks
                .Include(s => s.Warehouse)
                .Where(s => productIds.Contains(s.ProductId))
                .ToListAsync();

            var warehouseGroups = candidateStocks.GroupBy(s => s.WarehouseId);
            var eligibleWarehouses = new List<EligibleWarehouseDto>();

            foreach (var group in warehouseGroups)
            {
                bool canFulfill = true;
                foreach (var item in order.OrderItems)
                {
                    var stockRecord = group.FirstOrDefault(s => s.ProductId == item.ProductId);
                    if (stockRecord == null || (stockRecord.Quantity - stockRecord.AllocatedQuantity) < item.Quantity)
                    {
                        canFulfill = false;
                        break;
                    }
                }

                if (canFulfill)
                {
                    var warehouse = group.First().Warehouse;
                    eligibleWarehouses.Add(new EligibleWarehouseDto
                    {
                        WarehouseId = warehouse.WarehouseId,
                        WarehouseName = warehouse.Name
                    });
                }
            }

            return eligibleWarehouses;
        }

        public async Task<bool> AssignOrderToWarehouseAsync(int orderId, int warehouseId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) return false;

            // 1. Validate Stock
            foreach (var item in order.OrderItems)
            {
                var stock = await _context.Stocks
                    .FirstOrDefaultAsync(s => s.ProductId == item.ProductId && s.WarehouseId == warehouseId);

                if (stock == null || (stock.Quantity - stock.AllocatedQuantity) < item.Quantity)
                {
                    throw new Exception($"Warehouse {warehouseId} has insufficient available stock for Product {item.ProductId}.");
                }
            }

            // 2. Allocate Stock
            foreach (var item in order.OrderItems)
            {
                var stock = await _context.Stocks
                    .FirstAsync(s => s.ProductId == item.ProductId && s.WarehouseId == warehouseId);

                stock.AllocatedQuantity += item.Quantity;
            }

            // 3. Update Order
            order.WarehouseId = warehouseId;
            order.OrderStatus = OrderStatus.Approved;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.Approved.ToString(),
                Note = $"Assigned to Warehouse {warehouseId}. Stock Allocated.",
                Timestamp = DateTime.UtcNow,
                UserId = GetCurrentUserId()
            });

            await _context.SaveChangesAsync();

            // 4. Send Notification (Passing the full Order object now)
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());

            return true;
        }

        public async Task<bool> AutoAssignOrderAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) return false;
            if (order.OrderItems.Count == 0) return false;

            var productIds = order.OrderItems.Select(i => i.ProductId).ToList();

            var candidateStocks = await _context.Stocks
                .Where(s => productIds.Contains(s.ProductId))
                .ToListAsync();

            var warehouseGroups = candidateStocks.GroupBy(s => s.WarehouseId);
            int? validWarehouseId = null;

            foreach (var group in warehouseGroups)
            {
                var warehouseId = group.Key;
                bool canFulfill = true;

                foreach (var item in order.OrderItems)
                {
                    var stockRecord = group.FirstOrDefault(s => s.ProductId == item.ProductId);
                    if (stockRecord == null || (stockRecord.Quantity - stockRecord.AllocatedQuantity) < item.Quantity)
                    {
                        canFulfill = false;
                        break;
                    }
                }

                if (canFulfill)
                {
                    validWarehouseId = warehouseId;
                    break;
                }
            }

            if (validWarehouseId.HasValue)
            {
                // Allocate Stock
                foreach (var item in order.OrderItems)
                {
                    var stock = candidateStocks
                        .First(s => s.WarehouseId == validWarehouseId.Value && s.ProductId == item.ProductId);

                    stock.AllocatedQuantity += item.Quantity;
                }

                // Update Order
                order.WarehouseId = validWarehouseId.Value;
                order.OrderStatus = OrderStatus.Approved;

                _context.OrderLogs.Add(new OrderLog
                {
                    OrderId = order.OrderId,
                    Status = OrderStatus.Approved.ToString(),
                    Note = $"Auto-Assigned to Warehouse {validWarehouseId}. Stock Allocated.",
                    Timestamp = DateTime.UtcNow,
                    UserId = GetCurrentUserId()
                });

                await _context.SaveChangesAsync();

                // 4. Send Notification (Passing the full Order object now)
                await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());

                return true;
            }

            return false;
        }

        public async Task<bool> UpdateStatusToPackedAsync(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return false;

            if (order.OrderStatus != OrderStatus.Approved)
            {
                throw new Exception("Order must be Approved (Assigned) before packing.");
            }

            order.OrderStatus = OrderStatus.Packed;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.Packed.ToString(),
                Note = "Order Packed & Invoice Generated",
                Timestamp = DateTime.UtcNow,
                UserId = GetCurrentUserId()
            });

            await _context.SaveChangesAsync();
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());
            return true;
        }

        public async Task<bool> DispatchOrderAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .Include(o => o.Invoice)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) return false;

            var hasPaidInvoice = await _context.Invoices
                .AnyAsync(i => i.OrderId == orderId && i.PaymentStatus == PaymentStatus.Paid);

            if (!hasPaidInvoice)
            {
                throw new Exception("Cannot dispatch: This order has not been paid yet (No Invoice found).");
            }

            if (order.WarehouseId == null)
                throw new Exception("Warehouse not assigned to this order.");

            foreach (var item in order.OrderItems)
            {
                var stock = await _context.Stocks
                    .FirstOrDefaultAsync(s => s.ProductId == item.ProductId && s.WarehouseId == order.WarehouseId);

                if (stock != null)
                {
                    stock.Quantity -= item.Quantity;
                    stock.AllocatedQuantity -= item.Quantity;
                }
            }

            order.OrderStatus = OrderStatus.Shipped;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.Shipped.ToString(),
                Note = $"Shipped from Warehouse {order.WarehouseId}",
                Timestamp = DateTime.UtcNow,
                UserId = GetCurrentUserId()
            });

            await _context.SaveChangesAsync();
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());
            return true;
        }

        public async Task<bool> RejectOrderAsync(int orderId, string reason)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) return false;

            if (order.OrderStatus == OrderStatus.Shipped || order.OrderStatus == OrderStatus.Delivered)
                throw new Exception("Cannot reject an order that is already shipped.");

            await ReleaseStockIfReserved(order);

            order.OrderStatus = OrderStatus.Rejected;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = "Rejected",
                Note = $"Order Rejected by Manager. Reason: {reason}",
                Timestamp = DateTime.UtcNow,
                UserId = GetCurrentUserId()
            });

            await _context.SaveChangesAsync();
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString() + "\n Reason: " + reason);
            return true;
        }

        public async Task<bool> CancelOrderAsync(int orderId, string userId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) throw new KeyNotFoundException("Order not found.");

            if (order.UserId != userId && order.SalesAgentId != userId)
            {
                throw new UnauthorizedAccessException("You are not authorized to cancel this order.");
            }

            if (order.OrderStatus == OrderStatus.Shipped || order.OrderStatus == OrderStatus.Delivered)
            {
                throw new InvalidOperationException("Cannot cancel order. It has already been shipped.");
            }

            await ReleaseStockIfReserved(order);

            var oldStatus = order.OrderStatus;
            order.OrderStatus = OrderStatus.Cancelled;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.Cancelled.ToString(),
                Note = $"Customer Cancelled Order. (Was: {oldStatus})",
                Timestamp = DateTime.UtcNow,
                UserId = userId
            });

            await _context.SaveChangesAsync();
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());
            return true;
        }

        public async Task<bool> UpdateStatusToDeliveredAsync(int orderId)
        {
            var order = await _context.Orders.FindAsync(orderId);

            if (order == null) return false;

            if (order.OrderStatus != OrderStatus.Shipped)
            {
                throw new Exception("Order must be Shipped before it can be marked as Delivered.");
            }

            order.OrderStatus = OrderStatus.Delivered;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.Delivered.ToString(),
                Note = "Order successfully delivered to customer.",
                Timestamp = DateTime.UtcNow,
                UserId = GetCurrentUserId()
            });

            await _context.SaveChangesAsync();
            await CreateStatusNotificationAsync(order, order.OrderStatus.ToString());

            return true;
        }

        private async Task ReleaseStockIfReserved(Order order)
        {
            if (order.WarehouseId.HasValue && order.OrderStatus != OrderStatus.Shipped)
            {
                foreach (var item in order.OrderItems)
                {
                    var stock = await _context.Stocks
                        .FirstOrDefaultAsync(s => s.ProductId == item.ProductId && s.WarehouseId == order.WarehouseId);

                    if (stock != null)
                    {
                        stock.AllocatedQuantity -= item.Quantity;
                        if (stock.AllocatedQuantity < 0) stock.AllocatedQuantity = 0;
                    }
                }
            }
        }

        private static OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                OrderId = order.OrderId,
                OrderDate = order.OrderDate,
                OrderStatus = order.OrderStatus.ToString(),
                TotalAmount = order.TotalAmount,
                CustomerName = order.GuestName ?? "Unknown",
                CustomerEmail = order.GuestEmail ?? "",
                Items = order.OrderItems.Select(oi => new OrderItemDto
                {
                    ProductId = oi.ProductId,
                    ProductName = oi.Product?.Name ?? "Unknown",
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.UnitPrice * oi.Quantity
                }).ToList()
            };
        }
    }
}