namespace OrderManagement.Core.DTOs
{
    public class ProductDto
    {
        public int ProductId { get; set; }
        public string Name { get; set; }
        public string SKU { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }
        public int ReorderLevel { get; set; }
        public bool IsActive { get; set; }
        public string CategoryName { get; set; }
        public int CategoryId { get; set; }
    }
}