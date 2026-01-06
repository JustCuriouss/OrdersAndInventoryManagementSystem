using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OrderManagement.Core.Entities
{
    public enum OrderStatus
    {
        New = 0,
        Approved = 1,
        Packed = 2,
        Shipped = 3,
        Delivered = 4,
        Cancelled = 5,
        Rejected = 6
    }
    public class Order
    {
        [Key]
        public int OrderId { get; set; }
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;
        public OrderStatus OrderStatus { get; set; } = OrderStatus.New;

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        public string? GuestName { get; set; }
        public string? GuestEmail { get; set; }
        public string? GuestPhone { get; set; }

        public string? UserId { get; set; }
        public ApplicationUser? User { get; set; }

        public string? SalesAgentId { get; set; }

        public int? WarehouseId { get; set; }
        public Warehouse? Warehouse { get; set; }

        public ICollection<OrderItem> OrderItems { get; set; }
        public ICollection<OrderLog> OrderLogs { get; set; }
        public Invoice? Invoice { get; set; }
    }
}