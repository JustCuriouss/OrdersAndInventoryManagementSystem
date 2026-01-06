using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;

namespace OrderManagement.Infrastructure.Services
{
    public class StockService : IStockService
    {
        private readonly AppDbContext _context;

        public StockService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<StockDto>> GetStockByProductAsync(int productId)
        {
            var stocks = await _context.Stocks
                .Include(s => s.Product)
                .Include(s => s.Warehouse)
                .Where(s => s.ProductId == productId)
                .ToListAsync();

            return stocks.Select(s => MapToDto(s));
        }

        public async Task<IEnumerable<StockDto>> GetStockByWarehouseAsync(int warehouseId)
        {
            var stocks = await _context.Stocks
                .Include(s => s.Product)
                .Include(s => s.Warehouse)
                .Where(s => s.WarehouseId == warehouseId)
                .ToListAsync();

            return stocks.Select(s => MapToDto(s));
        }

        public async Task<StockDto> AddStockAsync(StockUpdateDto dto)
        {
            var stock = await _context.Stocks
                .Include(s => s.Product)
                .Include(s => s.Warehouse)
                .FirstOrDefaultAsync(s => s.ProductId == dto.ProductId && s.WarehouseId == dto.WarehouseId);

            if (stock == null)
            {
                stock = new Stock
                {
                    ProductId = dto.ProductId,
                    WarehouseId = dto.WarehouseId,
                    Quantity = dto.Quantity,
                    AllocatedQuantity = 0
                };
                _context.Stocks.Add(stock);

                await _context.SaveChangesAsync();

                await _context.Entry(stock).Reference(s => s.Product).LoadAsync();
                await _context.Entry(stock).Reference(s => s.Warehouse).LoadAsync();
            }
            else
            {
                stock.Quantity += dto.Quantity;
                await _context.SaveChangesAsync();
            }

            return MapToDto(stock);
        }

        public async Task<bool> RemoveStockAsync(StockUpdateDto dto)
        {
            var stock = await _context.Stocks
                .FirstOrDefaultAsync(s => s.ProductId == dto.ProductId && s.WarehouseId == dto.WarehouseId);

            if (stock == null) return false;

            if ((stock.Quantity - dto.Quantity) < stock.AllocatedQuantity)
            {
                throw new Exception($"Cannot remove stock. {stock.AllocatedQuantity} items are currently allocated to pending orders.");
            }

            if (stock.Quantity < dto.Quantity) return false;

            stock.Quantity -= dto.Quantity;
            await _context.SaveChangesAsync();
            return true;
        }

        private static StockDto MapToDto(Stock s)
        {
            var available = s.Quantity - s.AllocatedQuantity;

            string status = "In Stock";
            int reorderLevel = s.Product?.ReorderLevel ?? 0;

            if (available <= 0) status = "Out of Stock";
            else if (available <= reorderLevel) status = "Low Stock";

            return new StockDto
            {
                StockId = s.StockId,
                ProductId = s.ProductId,
                ProductName = s.Product?.Name ?? "Unknown",
                WarehouseId = s.WarehouseId,
                WarehouseName = s.Warehouse?.Name ?? "Unknown",

                Quantity = s.Quantity,
                AllocatedQuantity = s.AllocatedQuantity,
                AvailableQuantity = available,
                ReorderLevel = reorderLevel,
                Status = status
            };
        }
    }
}