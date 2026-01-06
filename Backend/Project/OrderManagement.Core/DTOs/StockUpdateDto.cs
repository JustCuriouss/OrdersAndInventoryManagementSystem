using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.DTOs
{
    public class StockUpdateDto
    {
        [Required]
        public int ProductId { get; set; }

        [Required]
        public int WarehouseId { get; set; }

        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
        public int Quantity { get; set; }
    }
}