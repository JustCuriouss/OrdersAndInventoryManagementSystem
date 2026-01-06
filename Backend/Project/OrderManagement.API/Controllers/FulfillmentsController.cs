using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Services;
using System.Security.Claims;

namespace OrderManagement.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class FulfillmentController : ControllerBase
    {
        private readonly IFulfillmentService _service;

        public FulfillmentController(IFulfillmentService service)
        {
            _service = service;
        }

        [HttpGet("pending")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<ActionResult<IEnumerable<OrderDto>>> GetPendingOrders()
        {
            return Ok(await _service.GetPendingOrdersAsync());
        }

        [HttpGet("orders/{orderId}/eligible-warehouses")]
        public async Task<ActionResult<IEnumerable<EligibleWarehouseDto>>> GetEligibleWarehouses(int orderId)
        {
            var warehouses = await _service.GetEligibleWarehousesAsync(orderId);

            if (warehouses == null || !warehouses.Any())
            {
                return Ok(new List<EligibleWarehouseDto>());
            }

            return Ok(warehouses);
        }

        [HttpPost("assign")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> AssignWarehouse([FromBody] AssignWarehouseDto dto)
        {
            try
            {
                var success = await _service.AssignOrderToWarehouseAsync(dto.OrderId, dto.WarehouseId);
                if (!success) return NotFound("Order not found");
                return Ok(new { message = "Order successfully assigned to warehouse." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("{id}/auto-assign")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> AutoAssign(int id)
        {
            try
            {
                var success = await _service.AutoAssignOrderAsync(id);
                if (!success)
                {
                    return BadRequest(new { message = "Auto-assignment failed. No single warehouse has sufficient stock for all items." });
                }
                return Ok(new { message = "Order successfully auto-assigned." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}/pack")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> MarkAsPacked(int id)
        {
            try
            {
                var success = await _service.UpdateStatusToPackedAsync(id);
                if (!success) return NotFound();
                return Ok(new { message = "Order status updated to Packed." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}/dispatch")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> DispatchOrder(int id)
        {
            try
            {
                var success = await _service.DispatchOrderAsync(id);
                if (!success) return NotFound();
                return Ok(new { message = "Order shipped and stock deducted." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{orderId}/delivered")]
        public async Task<IActionResult> MarkAsDelivered(int orderId)
        {
            try
            {
                var result = await _service.UpdateStatusToDeliveredAsync(orderId);
                if (!result) return NotFound();
                return Ok(new { Message = "Order successfully marked as delivered." });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("{id}/reject")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> RejectOrder(int id, [FromBody] RejectOrderDto dto)
        {

            try
            {
                var success = await _service.RejectOrderAsync(id, dto.Reason);

                if (!success) return NotFound();

                return Ok(new { message = "Order rejected." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("{id}/cancel")]
        [Authorize(Roles = "Customer, SalesExecutive")]
        public async Task<IActionResult> CancelOrder(int id)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User.FindFirst("UserId")?.Value;

            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            try
            {
                bool success = await _service.CancelOrderAsync(id, userId);

                if (!success)
                {
                    return NotFound(new { message = "Order not found." });
                }

                return Ok(new { message = "Order cancelled successfully." });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Forbid(); 
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message }); 
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An internal error occurred." });
            }
        }


    }
}