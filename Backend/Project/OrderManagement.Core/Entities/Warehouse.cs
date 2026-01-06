using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.Entities
{
    public class Warehouse
    {
        [Key]
        public int WarehouseId { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string Building { get; set; }

        [Required]
        public string Street { get; set; }

        [Required]
        public string City { get; set; }

        [Required]
        public string State { get; set; }

        [Required]
        public string ZipCode { get; set; }
    }
}