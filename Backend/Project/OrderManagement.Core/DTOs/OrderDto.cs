using OrderManagement.Core.Entities;

namespace OrderManagement.Core.DTOs
{
    public class OrderDto
    {
        public int OrderId { get; set; }
        public DateTime OrderDate { get; set; }
        public string OrderStatus { get; set; }
        public decimal TotalAmount { get; set; }
        public string PaymentStatus { get; set; } = "Pe";

        public string CustomerName { get; set; }
        public string CustomerEmail { get; set; }
        public List<OrderItemDto> Items { get; set; }
    }
}