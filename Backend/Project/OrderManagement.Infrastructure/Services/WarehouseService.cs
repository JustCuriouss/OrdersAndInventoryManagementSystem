using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;

namespace OrderManagement.Infrastructure.Services
{
    public class WarehouseService : IWarehouseService
    {
        private readonly AppDbContext _context;

        public WarehouseService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<WarehouseDto>> GetAllAsync()
        {
            return await _context.Warehouses
                .Select(w => new WarehouseDto
                {
                    WarehouseId = w.WarehouseId,
                    Name = w.Name,
                    Building = w.Building,
                    Street = w.Street,
                    City = w.City,
                    State = w.State,
                    ZipCode = w.ZipCode
                })
                .ToListAsync();
        }

        public async Task<WarehouseDto> GetByIdAsync(int id)
        {
            var w = await _context.Warehouses.FindAsync(id);
            if (w == null) return null;

            return new WarehouseDto
            {
                WarehouseId = w.WarehouseId,
                Name = w.Name,
                Building = w.Building,
                Street = w.Street,
                City = w.City,
                State = w.State,
                ZipCode = w.ZipCode
            };
        }

        public async Task<WarehouseDto> CreateAsync(CreateWarehouseDto dto)
        {
            var warehouse = new Warehouse
            {
                Name = dto.Name,
                Building = dto.Building,
                Street = dto.Street,
                City = dto.City,
                State = dto.State,
                ZipCode = dto.ZipCode
            };

            _context.Warehouses.Add(warehouse);
            await _context.SaveChangesAsync();

            return new WarehouseDto
            {
                WarehouseId = warehouse.WarehouseId,
                Name = warehouse.Name,
                Building = warehouse.Building,
                Street = warehouse.Street,
                City = warehouse.City,
                State = warehouse.State,
                ZipCode = warehouse.ZipCode
            };
        }

        public async Task<bool> UpdateAsync(int id, CreateWarehouseDto dto)
        {
            var warehouse = await _context.Warehouses.FindAsync(id);
            if (warehouse == null) return false;

            warehouse.Name = dto.Name;
            warehouse.Building = dto.Building;
            warehouse.Street = dto.Street;
            warehouse.City = dto.City;
            warehouse.State = dto.State;
            warehouse.ZipCode = dto.ZipCode;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var warehouse = await _context.Warehouses.FindAsync(id);
            if (warehouse == null) return false;

            _context.Warehouses.Remove(warehouse);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}