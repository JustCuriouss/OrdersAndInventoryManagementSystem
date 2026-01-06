namespace OrderManagement.Core.DTOs
{
    public class FinancialInvoiceDto
    {
        public int OrderId { get; set; }
        public DateTime InvoiceDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string PaymentStatus { get; set; }
        public string CustomerName { get; set; }
        public string CustomerEmail { get; set; }
    }
}