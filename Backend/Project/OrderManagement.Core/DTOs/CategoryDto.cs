using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.DTOs
{
    public class CategoryDto
    {
        public int CategoryId { get; set; }

        [Required]
        public string Name { get; set; }
    }
}