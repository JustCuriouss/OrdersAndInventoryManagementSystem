using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using OrderManagement.Core.Interfaces;
using OrderManagement.Infrastructure.Data;

namespace OrderManagement.Infrastructure.Services
{
    public class InvoiceService : IInvoiceService
    {
        private readonly AppDbContext _context;

        public InvoiceService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<InvoiceDto> GenerateInvoiceAsync(int orderId)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);

            if (order == null) throw new Exception("Order not found");

            if (order.OrderStatus == OrderStatus.Cancelled || order.OrderStatus == OrderStatus.Rejected)
            {
                throw new Exception("Cannot generate invoice for cancelled or rejected orders.");
            }

            var existingInvoice = await _context.Invoices.FirstOrDefaultAsync(i => i.OrderId == orderId);
            if (existingInvoice != null)
            {
                return await GetInvoiceByIdAsync(existingInvoice.InvoiceId);
            }

            var invoice = new Invoice
            {
                OrderId = orderId,
                InvoiceDate = DateTime.UtcNow,
                TotalAmount = order.TotalAmount,
                PaymentStatus = PaymentStatus.Paid
            };

            _context.Invoices.Add(invoice);

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = orderId,
                Status = order.OrderStatus.ToString(),
                Note = "Payment Received - Invoice Generated",
                Timestamp = DateTime.UtcNow,
                UserId = order.UserId ?? order.SalesAgentId
            });

            await _context.SaveChangesAsync();

            return await GetInvoiceByIdAsync(invoice.InvoiceId);
        }

        public async Task<IEnumerable<FinancialInvoiceDto>> GetAllInvoicesForFinanceAsync()
        {
            return await _context.Invoices
                .Include(i => i.Order)
                // Filter out Rejected and Cancelled orders here
                .Where(i => i.Order.OrderStatus != OrderStatus.Rejected &&
                            i.Order.OrderStatus != OrderStatus.Cancelled)
                .OrderByDescending(i => i.InvoiceDate)
                .Select(i => new FinancialInvoiceDto
                {
                    OrderId = i.OrderId,
                    InvoiceDate = i.InvoiceDate,
                    TotalAmount = i.TotalAmount,
                    PaymentStatus = i.PaymentStatus.ToString(),
                    CustomerName = i.Order.GuestName ?? "Unknown",
                    CustomerEmail = i.Order.GuestEmail ?? "N/A"
                })
                .ToListAsync();
        }

        public async Task<InvoiceDto?> GetInvoiceByOrderIdAsync(int orderId)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Order)
                .ThenInclude(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(i => i.OrderId == orderId);

            if (invoice == null) return null;

            return MapToDto(invoice);
        }

        public async Task<Invoice> CreatePendingInvoiceAsync(int orderId, decimal amount)
        {
            var existingInvoice = await _context.Invoices.FirstOrDefaultAsync(i => i.OrderId == orderId);
            if (existingInvoice != null) return existingInvoice;

            var invoice = new Invoice
            {
                OrderId = orderId,
                InvoiceDate = DateTime.UtcNow,
                TotalAmount = amount,
                PaymentStatus = PaymentStatus.Pending
            };

            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();
            return invoice;
        }

        public async Task<bool> MarkAsPaidAsync(int orderId)
        {
            var invoice = await _context.Invoices.FirstOrDefaultAsync(i => i.OrderId == orderId);

            if (invoice == null) return false;

            invoice.PaymentStatus = PaymentStatus.Paid;
            invoice.InvoiceDate = DateTime.UtcNow;

            _context.Invoices.Update(invoice);

            _context.OrderLogs.Add(new OrderLog
            {
                OrderId = orderId,
                Status = "Paid",
                Note = "Customer completed payment. Invoice updated to Paid.",
                Timestamp = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<InvoiceDto> GetInvoiceByIdAsync(int invoiceId)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Order)
                .ThenInclude(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(i => i.InvoiceId == invoiceId);

            if (invoice == null) return null;

            return MapToDto(invoice);
        }

        public async Task<IEnumerable<InvoiceDto>> GetInvoicesByUserIdAsync(string userId)
        {
            var invoices = await _context.Invoices
                .Include(i => i.Order)
                .ThenInclude(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(i => i.Order.UserId == userId)
                .OrderByDescending(i => i.InvoiceDate)
                .ToListAsync();

            return invoices.Select(MapToDto);
        }

        private static InvoiceDto MapToDto(Invoice invoice)
        {
            return new InvoiceDto
            {
                InvoiceId = invoice.InvoiceId,
                OrderId = invoice.OrderId,
                InvoiceDate = invoice.InvoiceDate,
                TotalAmount = invoice.TotalAmount,
                PaymentStatus = invoice.PaymentStatus.ToString(),
                CustomerName = invoice.Order.GuestName,
                CustomerEmail = invoice.Order.GuestEmail,
                Items = invoice.Order.OrderItems.Select(oi => new OrderItemDto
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