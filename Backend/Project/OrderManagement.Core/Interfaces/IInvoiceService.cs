using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;

namespace OrderManagement.Core.Interfaces
{
    public interface IInvoiceService
    {
        Task<InvoiceDto> GenerateInvoiceAsync(int orderId);
        Task<InvoiceDto> GetInvoiceByIdAsync(int invoiceId);
        Task<IEnumerable<InvoiceDto>> GetInvoicesByUserIdAsync(string userId);
        Task<InvoiceDto?> GetInvoiceByOrderIdAsync(int orderId);
        Task<IEnumerable<FinancialInvoiceDto>> GetAllInvoicesForFinanceAsync();
        Task<bool> MarkAsPaidAsync(int orderId);
        Task<Invoice> CreatePendingInvoiceAsync(int orderId, decimal amount);
    }
}