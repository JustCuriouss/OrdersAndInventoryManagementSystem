using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace OrderManagement.Core.Interfaces
{
    public interface INotificationService
    {
        Task<IEnumerable<Notification>> GetNotificationsForRoleAsync(string role);
        Task<IEnumerable<Notification>> GetNotificationsForUserAsync();
        Task CreateNotificationAsync(string? userId, string? role, string message);
        Task<bool> MarkAsRead(int id);
    }
}
