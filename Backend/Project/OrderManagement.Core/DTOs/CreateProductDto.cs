using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.DTOs
{
    public class CreateProductDto
    {
        [Required]
        public string Name { get; set; }

        [Required]
        public string SKU { get; set; }

        [Required]
        public string Description { get; set; }

        [Required]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than 0")]
        public decimal Price { get; set; }

        [Required]
        public int ReorderLevel { get; set; }

        [Required]
        public int CategoryId { get; set; }
    }
}