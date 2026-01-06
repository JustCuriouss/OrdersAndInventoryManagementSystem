using System.ComponentModel.DataAnnotations;

namespace OrderManagement.Core.DTOs
{
    public class CreateCustomerOrderDto
    {
        [Required]
        public List<CreateOrderItemDto> Items { get; set; }
    }

    public class CreateGuestOrderDto
    {
        [Required]
        public List<CreateOrderItemDto> Items { get; set; }

        [Required]
        public string GuestName { get; set; }
        [Required]
        [EmailAddress]
        public string GuestEmail { get; set; }
        [Required]
        [Phone]
        public string GuestPhone { get; set; }

    }
}