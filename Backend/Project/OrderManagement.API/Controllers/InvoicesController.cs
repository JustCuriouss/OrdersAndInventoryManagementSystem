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
    public class InvoicesController : ControllerBase
    {
        private readonly IInvoiceService _service;

        public InvoicesController(IInvoiceService service)
        {
            _service = service;
        }

        [HttpPost("generate/{orderId}")]
        [Authorize(Roles = "Customer,SalesExecutive")]
        public async Task<ActionResult<InvoiceDto>> Generate(int orderId)
        {
            try
            {
                var invoice = await _service.GenerateInvoiceAsync(orderId);
                return CreatedAtAction(nameof(GetById), new { id = invoice.InvoiceId }, invoice);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("finance-summary")]
        [Authorize(Roles = "FinanceOfficer")]
        public async Task<ActionResult<IEnumerable<FinancialInvoiceDto>>> GetFinanceSummary()
        {
            var invoices = await _service.GetAllInvoicesForFinanceAsync();
            return Ok(invoices);
        }

        [HttpGet("order/{orderId}")]
        public async Task<ActionResult<InvoiceDto>> GetByOrderId(int orderId)
        {
            var invoice = await _service.GetInvoiceByOrderIdAsync(orderId);

            if (invoice == null)
            {
                return NotFound($"No invoice found for Order ID {orderId}");
            }

            return Ok(invoice);
        }

        [HttpPost("pay/{orderId}")]
        public async Task<IActionResult> PayOrder(int orderId)
        {
            var success = await _service.MarkAsPaidAsync(orderId);
            if (!success) return NotFound();

            return Ok("Payment successful");
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<InvoiceDto>> GetById(int id)
        {
            var invoice = await _service.GetInvoiceByIdAsync(id);
            if (invoice == null) return NotFound();
            return Ok(invoice);
        }

        [HttpGet("my-invoices")]
        [Authorize(Roles="Customer")]
        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetMyInvoices()
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                         ?? User.FindFirst("UserId")?.Value
                         ?? User.FindFirst("sub")?.Value;
            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            return Ok(await _service.GetInvoicesByUserIdAsync(userId));
        }
    }
}