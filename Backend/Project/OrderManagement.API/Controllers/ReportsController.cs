using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.Interfaces;

[ApiController]
[Route("api/orders/reports")]
[Authorize(Roles = "WarehouseManager")]
public class ReportsController : ControllerBase
{
    private readonly IOrderService _service;

    public ReportsController(IOrderService service)
    {
        _service = service;
    }

    [HttpGet("inventory-value")]
    public async Task<IActionResult> GetInventoryValueReport()
    {
        var report = await _service.GetStockValueByCategoryAsync();
        return Ok(report);
    }

    [HttpGet("fulfillment-stats")]
    public async Task<IActionResult> GetFulfillmentStats()
    {
        var stats = await _service.GetFulfillmentStatsAsync();
        return Ok(stats);
    }
}