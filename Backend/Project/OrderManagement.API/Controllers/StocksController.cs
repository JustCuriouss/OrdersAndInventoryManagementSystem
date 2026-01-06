using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Interfaces;

namespace OrderManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StocksController : ControllerBase
    {
        private readonly IStockService _service;

        public StocksController(IStockService service)
        {
            _service = service;
        }

        [HttpGet("product/{productId}")]
        public async Task<ActionResult<IEnumerable<StockDto>>> GetByProduct(int productId)
        {
            return Ok(await _service.GetStockByProductAsync(productId));
        }

        [HttpGet("warehouse/{warehouseId}")]
        public async Task<ActionResult<IEnumerable<StockDto>>> GetByWarehouse(int warehouseId)
        {
            return Ok(await _service.GetStockByWarehouseAsync(warehouseId));
        }

        [HttpPost("add")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<ActionResult<StockDto>> AddStock(StockUpdateDto dto)
        {
            var result = await _service.AddStockAsync(dto);
            return Ok(result);
        }

        [HttpPost("remove")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> RemoveStock(StockUpdateDto dto)
        {
            var success = await _service.RemoveStockAsync(dto);
            if (!success) return BadRequest("Insufficient stock or product not found.");

            return Ok(new { message = "Stock removed successfully" });
        }
    }
}