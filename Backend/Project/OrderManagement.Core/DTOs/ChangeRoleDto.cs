using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.DTOs
{
    public class ChangeRoleDto
    {
        [Required]
        public string Role { get; set; } 
    }
}