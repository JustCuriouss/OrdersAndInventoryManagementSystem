using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace OrderManagement.Infrastructure.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IInvoiceService _invoiceService;

        public OrderService(
            AppDbContext context,
            UserManager<ApplicationUser> userManager,
            IHttpContextAccessor httpContextAccessor,
            IInvoiceService invoiceService)
        {
            _context = context;
            _userManager = userManager;
            _httpContextAccessor = httpContextAccessor;
            _invoiceService = invoiceService;
        }

        private string? GetCurrentUserId()
        {
            var user = _httpContextAccessor.HttpContext?.User;
            return user?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                ?? user?.FindFirst("UserId")?.Value;
        }

        public async Task<IEnumerable<SalesReportDto>> GetSalesReportAsync(DateTime startDate, DateTime endDate, int? productId)
        {
            var query = _context.OrderItems
                .Include(oi => oi.Order)
                .Include(oi => oi.Product)
                .Where(oi => oi.Order.OrderDate >= startDate && oi.Order.OrderDate <= endDate)
                .Where(oi => oi.Order.Invoice != null)
                .Where(oi => oi.Order.OrderStatus != OrderStatus.Cancelled && oi.Order.OrderStatus != OrderStatus.Rejected);

            if (productId.HasValue)
            {
                query = query.Where(oi => oi.ProductId == productId.Value);
            }

            return await query
                .Select(oi => new SalesReportDto
                {
                    OrderDate = DateOnly.FromDateTime(oi.Order.OrderDate),
                    OrderStatus = oi.Order.OrderStatus.ToString(),
                    ProductName = oi.Product.Name,
                    QuantitySold = oi.Quantity,
                    TotalRevenue = oi.UnitPrice * oi.Quantity,
                    SalesAgentId = oi.Order.SalesAgentId
                })
                .OrderByDescending(r => r.OrderDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<TopSellingProductDto>> GetTopSellingProductsAsync(int topN)
        {
            return await _context.OrderItems
                .Include(oi => oi.Order)
                .Where(oi => oi.Order.Invoice != null)
                .Where(oi => oi.Order.OrderStatus != OrderStatus.Cancelled && oi.Order.OrderStatus != OrderStatus.Rejected)
                .GroupBy(oi => oi.Product.Name)
                .Select(g => new TopSellingProductDto
                {
                    ProductName = g.Key,
                    TotalUnitsSold = g.Sum(x => x.Quantity),
                    TotalRevenueGenerated = g.Sum(x => x.Quantity * x.UnitPrice)
                })
                .OrderByDescending(x => x.TotalUnitsSold)
                .Take(topN)
                .ToListAsync();
        }


        public async Task<IEnumerable<InventoryValueDto>> GetStockValueByCategoryAsync()
        {
            return await _context.Products
                .Join(_context.Stocks,
                    p => p.ProductId,
                    s => s.ProductId,
                    (p, s) => new { p.Category.Name, p.Price, s.Quantity })
                .GroupBy(x => x.Name)
                .Select(g => new InventoryValueDto
                {
                    CategoryName = g.Key,
                    TotalValue = g.Sum(x => x.Quantity * x.Price),
                    TotalQuantity = g.Sum(x => x.Quantity)
                })
                .ToListAsync();
        }

        public async Task<FulfillmentStatsDto> GetFulfillmentStatsAsync()
        {
            var stats = await _context.Orders
                .GroupBy(o => o.OrderStatus)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToListAsync();

            return new FulfillmentStatsDto
            {
                Created = stats.FirstOrDefault(s => s.Status == OrderStatus.New)?.Count ?? 0,
                Approved = stats.FirstOrDefault(s => s.Status == OrderStatus.Approved)?.Count ?? 0,
                Packed = stats.FirstOrDefault(s => s.Status == OrderStatus.Packed)?.Count ?? 0,
                Shipped = stats.FirstOrDefault(s => s.Status == OrderStatus.Shipped)?.Count ?? 0,
                Delivered = stats.FirstOrDefault(s => s.Status == OrderStatus.Delivered)?.Count ?? 0,
                Cancelled = stats.FirstOrDefault(s => s.Status == OrderStatus.Cancelled)?.Count ?? 0,
                Rejected = stats.FirstOrDefault(s => s.Status == OrderStatus.Rejected)?.Count ?? 0
            };
        }

        public async Task<OrderDto> CreateOrderForUserAsync(string userId, CreateCustomerOrderDto dto)
        {
            var user = await _context.Users.FindAsync(userId); 
            if (user == null) throw new Exception("User not found");

            var order = new Order
            {
                UserId = userId,
                GuestName = $"{user.FirstName} {user.LastName}",
                GuestEmail = user.Email,
                GuestPhone = user.PhoneNumber,
                OrderDate = DateTime.UtcNow,
                OrderStatus = OrderStatus.New
            };

            await ProcessOrderItems(order, dto.Items);
            await _invoiceService.CreatePendingInvoiceAsync(order.OrderId, order.TotalAmount);
            return await GetOrderByIdAsync(order.OrderId);
        }

        public async Task<OrderDto> CreateOrderForGuestAsync(CreateGuestOrderDto dto)
        {
            var currentAgentId = GetCurrentUserId();

            var order = new Order
            {
                UserId = null,
                SalesAgentId = currentAgentId,

                GuestName = dto.GuestName,
                GuestEmail = dto.GuestEmail,
                GuestPhone = dto.GuestPhone,

                OrderDate = DateTime.UtcNow,
                OrderStatus = OrderStatus.New
            };

            await ProcessOrderItems(order, dto.Items);
            return await GetOrderByIdAsync(order.OrderId);
        }

        private static OrderDto MapToDto(Order order)
        {
            return new OrderDto
            {
                OrderId = order.OrderId,
                OrderDate = order.OrderDate,
                OrderStatus = order.OrderStatus.ToString(),
                TotalAmount = order.TotalAmount,
                CustomerName = order.GuestName,
                CustomerEmail = order.GuestEmail,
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
        private async Task ProcessOrderItems(Order order, List<CreateOrderItemDto> items)
        {
            decimal totalAmount = 0;
            order.OrderItems = new List<OrderItem>();

            foreach (var itemDto in items)
            {

                var product = await _context.Products.FindAsync(itemDto.ProductId);
                if (product == null) throw new Exception($"Product {itemDto.ProductId} not found");

                // EF Core translates this to "SUM(Quantity - AllocatedQuantity)" in SQL -> WORKS
                var totalStock = await _context.Stocks
                    .Where(s => s.ProductId == itemDto.ProductId)
                    .SumAsync(s => s.Quantity - s.AllocatedQuantity);

                if (totalStock < itemDto.Quantity)
                {
                    throw new Exception($"Insufficient stock for {product.Name}. Available: {totalStock}");
                }

                var orderItem = new OrderItem
                {
                    ProductId = product.ProductId,
                    Quantity = itemDto.Quantity,
                    UnitPrice = product.Price
                };

                order.OrderItems.Add(orderItem);
                totalAmount += (product.Price * itemDto.Quantity);
            }

            order.TotalAmount = totalAmount;

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = OrderStatus.New.ToString(),
                Note = "Order Placed",
                Timestamp = DateTime.UtcNow,
                UserId = order.UserId
            });
            await _context.SaveChangesAsync();
        }

        public async Task<OrderDto> GetOrderByIdAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) return null;
            return MapToDto(order);
        }

        public async Task<IEnumerable<OrderDto>> GetMyOrdersAsync(string userId)
        {
            if (string.IsNullOrEmpty(userId)) return Enumerable.Empty<OrderDto>();

            var orders = await _context.Orders
                .Include(o => o.Invoice)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId || o.SalesAgentId == userId)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return orders.Select(o => new OrderDto
            {
                OrderId = o.OrderId,
                OrderDate = o.OrderDate,
                OrderStatus = o.OrderStatus.ToString(),
                TotalAmount = o.TotalAmount,
                CustomerName = o.GuestName ?? "Unknown",
                CustomerEmail = o.GuestEmail ?? "",
                PaymentStatus = o.Invoice != null
                    ? o.Invoice.PaymentStatus.ToString()
                    : PaymentStatus.Pending.ToString(),
                Items = o.OrderItems.Select(oi => new OrderItemDto
                {
                    ProductId = oi.ProductId,
                    ProductName = oi.Product?.Name ?? "Unknown",
                    Quantity = oi.Quantity,
                    UnitPrice = oi.UnitPrice,
                    TotalPrice = oi.UnitPrice * oi.Quantity
                }).ToList()
            });
        }

        public async Task<IEnumerable<OrderDto>> GetAllOrdersAsync()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return orders.Select(MapToDto);
        }

        public async Task<bool> UpdateOrderStatusAsync(int orderId, OrderStatus status)
        {
            var order = await _context.Orders.FindAsync(orderId);
            if (order == null) return false;

            var adminId = GetCurrentUserId();

            order.OrderStatus = status;

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = order.OrderId,
                Status = status.ToString(),
                Note = $"Status updated to {status}",
                Timestamp = DateTime.UtcNow,
                UserId = adminId 
            });

            await _context.SaveChangesAsync();
            return true;
        }

    }
}