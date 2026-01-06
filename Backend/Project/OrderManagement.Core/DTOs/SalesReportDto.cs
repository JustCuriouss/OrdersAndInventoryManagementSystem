public class SalesReportDto
{
    public DateOnly OrderDate { get; set; } 
    public string OrderStatus { get; set; }
    public string ProductName { get; set; }
    public int QuantitySold { get; set; }
    public decimal TotalRevenue { get; set; }
    public string? SalesAgentId { get; set; }
}