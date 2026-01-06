using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using OrderManagement.Infrastructure.Data;
using OrderManagement.Core.Entities;

public class StockMonitorService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;

    public StockMonitorService(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                var lowStocks = await context.Stocks
                    .Include(s => s.Product)
                    .Include(s => s.Warehouse)
                    .Where(s => s.Quantity -s.AllocatedQuantity<= s.Product.ReorderLevel)
                    .ToListAsync(stoppingToken);

                foreach (var stock in lowStocks)
                {
                    var message = $"Low Stock Alert: {stock.Product.Name} in {stock.Warehouse.Name}. Current: {stock.Quantity}";

                    bool alreadyNotified = await context.Notifications
                        .AnyAsync(n => n.Message == message && !n.IsRead, stoppingToken);

                    if (!alreadyNotified)
                    {
                        context.Notifications.Add(new Notification
                        {
                            Message = message,
                            Role = "WarehouseManager",
                            CreatedAt = DateTime.UtcNow
                        });
                    }
                }

                await context.SaveChangesAsync(stoppingToken);
            }

            await Task.Delay(TimeSpan.FromHours(1), stoppingToken);
        }
    }
}