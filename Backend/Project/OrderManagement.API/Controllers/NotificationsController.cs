using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OrderManagement.Core.Interfaces;
using System.Security.Claims;

namespace OrderManagement.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class NotificationsController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public NotificationsController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet("my-notifications")]
        public async Task<IActionResult> GetCustomerNotifications()
        {
            var notifications = await _notificationService.GetNotificationsForUserAsync();
            return Ok(notifications);
        }

        [HttpGet("warehouse-alerts")]
        [Authorize(Roles = "WarehouseManager")]
        public async Task<IActionResult> GetWarehouseNotifications()
        {
            var notifications = await _notificationService.GetNotificationsForRoleAsync("WarehouseManager");
            return Ok(notifications);
        }

        [HttpPost("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            bool success = await _notificationService.MarkAsRead(id);
            if (!success) return NotFound();

            return Ok();
        }
    }
}
