using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.Entities
{
    public class OrderLog
    {
        [Key]
        public int LogId { get; set; }
        public string Status { get; set; }
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public string Note { get; set; }

        public string? UserId { get; set; }
        public ApplicationUser User { get; set; }

        public int OrderId { get; set; }
        public Order Order { get; set; }
    }
}