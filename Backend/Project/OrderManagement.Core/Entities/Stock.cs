using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace OrderManagement.Core.Entities
{
    public class Stock
    {
        public int StockId { get; set; }

        public int ProductId { get; set; }
        public Product Product { get; set; }

        public int WarehouseId { get; set; }
        public Warehouse Warehouse { get; set; }

        public int Quantity { get; set; }

        public int AllocatedQuantity { get; set; } = 0;

        [NotMapped]
        public int AvailableToSell => Quantity - AllocatedQuantity;

        [Timestamp]
        public byte[] RowVersion { get; set; }
    }
}