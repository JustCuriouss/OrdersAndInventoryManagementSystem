using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OrderManagement.Core.DTOs
{
    public class FulfillmentStatsDto
    {
        public int Created { get; set; }
        public int Approved { get; set; }
        public int Packed { get; set; }
        public int Shipped { get; set; }
        public int Delivered { get; set; }
        public int Cancelled { get; set; }
        public int Rejected { get; set; }
    }
}
