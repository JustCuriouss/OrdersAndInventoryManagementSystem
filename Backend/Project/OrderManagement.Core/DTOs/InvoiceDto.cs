namespace OrderManagement.Core.DTOs
{
    public class InvoiceDto
    {
        public int InvoiceId { get; set; }
        public int OrderId { get; set; }
        public DateTime InvoiceDate { get; set; }
        public decimal TotalAmount { get; set; }
        public string CustomerName { get; set; }
        public string CustomerEmail { get; set; }
        public string PaymentStatus { get; set; }

        public List<OrderItemDto> Items { get; set; }
    }
}