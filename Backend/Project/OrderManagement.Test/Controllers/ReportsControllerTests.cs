using Moq;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.Core.Interfaces;
using OrderManagement.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OrderManagement.Test.Controllers
{
    public class ReportsControllerTests
    {
        private readonly Mock<IOrderService> _mockService;
        private readonly ReportsController _controller;

        public ReportsControllerTests()
        {
            _mockService = new Mock<IOrderService>();
            _controller = new ReportsController(_mockService.Object);
        }

        [Fact]
        public async Task GetInventoryValueReport_ReturnsOk()
        {
            _mockService.Setup(s => s.GetStockValueByCategoryAsync())
                .ReturnsAsync(new List<InventoryValueDto>());

            var result = await _controller.GetInventoryValueReport();

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public async Task GetFulfillmentStats_ReturnsOk()
        {
            _mockService.Setup(s => s.GetFulfillmentStatsAsync())
               .ReturnsAsync(new FulfillmentStatsDto());

            var result = await _controller.GetFulfillmentStats();

            Assert.IsType<OkObjectResult>(result);
        }
    }
}
