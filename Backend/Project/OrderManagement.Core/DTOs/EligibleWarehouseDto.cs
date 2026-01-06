using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OrderManagement.Core.DTOs
{
    public class EligibleWarehouseDto
    {
        public int WarehouseId { get; set; }

        [Required]
        public string WarehouseName { get; set; }
    }
}
