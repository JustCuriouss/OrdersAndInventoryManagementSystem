using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;

namespace OrderManagement.Infrastructure.Services
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;

        public ProductService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ProductDto>> GetAllAsync()
        {
            return await _context.Products
                .Include(p => p.Category)
                .Select(p => new ProductDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    SKU = p.SKU,
                    Description = p.Description,
                    Price = p.Price,
                    ReorderLevel = p.ReorderLevel,
                    IsActive = p.IsActive,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category.Name
                })
                .ToListAsync();
        }

        public async Task<IEnumerable<ProductStockDto>> GetProductsWithStockAsync()
        {
            var products = await _context.Products
                .Include(p => p.Category)
                .Select(p => new ProductStockDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    SKU = p.SKU,
                    Description = p.Description,
                    Price = p.Price,
                    IsActive = p.IsActive,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category.Name,
                    Stock = (int?)_context.Stocks
                        .Where(s => s.ProductId == p.ProductId)
                        .Max(s => (int?)(s.Quantity - s.AllocatedQuantity)) ?? 0
                })
                .ToListAsync();

            return products;
        }

        public async Task<ProductDto> GetByIdAsync(int id)
        {
            var p = await _context.Products
                .Include(x => x.Category)
                .FirstOrDefaultAsync(x => x.ProductId == id);

            if (p == null) return null;

            return new ProductDto
            {
                ProductId = p.ProductId,
                Name = p.Name,
                SKU = p.SKU,
                Description = p.Description,
                Price = p.Price,
                ReorderLevel = p.ReorderLevel,
                IsActive = p.IsActive,
                CategoryId = p.CategoryId,
                CategoryName = p.Category.Name
            };
        }

        public async Task<ProductDto> CreateAsync(CreateProductDto dto)
        {
            var category = await _context.Categories.FindAsync(dto.CategoryId);
            if (category == null)
            {
                throw new Exception("Category not found"); 
            }

            var product = new Product
            {
                Name = dto.Name,
                SKU = dto.SKU,
                Description = dto.Description,
                Price = dto.Price,
                ReorderLevel = dto.ReorderLevel,
                CategoryId = dto.CategoryId,
                IsActive = true
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return new ProductDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                SKU = product.SKU,
                Description = product.Description,
                Price = product.Price,
                ReorderLevel = product.ReorderLevel,
                IsActive = product.IsActive,
                CategoryId = product.CategoryId,
                CategoryName = category.Name
            };
        }

        public async Task<bool> UpdateAsync(int id, CreateProductDto dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return false;

            product.Name = dto.Name;
            product.SKU = dto.SKU;
            product.Description = dto.Description;
            product.Price = dto.Price;
            product.ReorderLevel = dto.ReorderLevel;
            product.CategoryId = dto.CategoryId;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ToggleActiveStatusAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
            {
                return false;
            }

            product.IsActive = !product.IsActive;

            _context.Products.Update(product);
            await _context.SaveChangesAsync();

            return true;
        }
    }
}