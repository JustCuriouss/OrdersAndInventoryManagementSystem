using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using System.Security.Claims;

namespace OrderManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _service;

        public OrdersController(IOrderService service)
        {
            _service = service;
        }

        [HttpPost("customer")]
        [Authorize(Roles = "Customer")]
        public async Task<ActionResult<OrderDto>> PlaceCustomerOrder(CreateCustomerOrderDto dto)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("UserId")?.Value;

            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            try
            {
                var order = await _service.CreateOrderForUserAsync(userId, dto);
                return CreatedAtAction(nameof(GetById), new { id = order.OrderId }, order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("guest")]
        [Authorize(Roles = "SalesExecutive")]
        public async Task<ActionResult<OrderDto>> PlaceGuestOrder(CreateGuestOrderDto dto)
        {
            try
            {
                var order = await _service.CreateOrderForGuestAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = order.OrderId }, order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("my-orders")]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetMyOrders()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("UserId")?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var orders = await _service.GetMyOrdersAsync(userId)
                 ?? new List<OrderDto>();

            return Ok(orders);
        }

        [HttpGet]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetAll()
        {
            return Ok(await _service.GetAllOrdersAsync());
        }

        [HttpGet("sales")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> GetSalesReport(
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate,
            [FromQuery] int? productId)
        {
            var start = startDate ?? DateTime.UtcNow.AddDays(-30);
            var end = endDate ?? DateTime.UtcNow;

            var report = await _service.GetSalesReportAsync(start, end, productId);
            return Ok(report);
        }

        [HttpGet("top-products")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> GetTopProducts([FromQuery] int count = 5)
        {
            var topProducts = await _service.GetTopSellingProductsAsync(count);
            return Ok(topProducts);
        }

        [HttpGet("{id}")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<ActionResult<OrderDto>> GetById(int id)
        {
            var order = await _service.GetOrderByIdAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusDto dto)
        {
            if (Enum.TryParse<OrderStatus>(dto.Status, true, out var statusEnum))
            {
                var success = await _service.UpdateOrderStatusAsync(id, statusEnum);
                if (!success) return NotFound();
                return Ok(new { message = "Status updated successfully" });
            }
            return BadRequest("Invalid Status");
        }
    }
}