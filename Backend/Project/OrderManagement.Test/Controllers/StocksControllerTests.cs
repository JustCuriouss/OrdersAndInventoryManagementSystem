using Moq;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.API.Controllers;
using OrderManagement.Core.Interfaces;
using OrderManagement.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OrderManagement.Test.Controllers
{
    public class StocksControllerTests
    {
        private readonly Mock<IStockService> _mockService;
        private readonly StocksController _controller;

        public StocksControllerTests()
        {
            _mockService = new Mock<IStockService>();
            _controller = new StocksController(_mockService.Object);
        }

        [Fact]
        public async Task AddStock_ReturnsOk()
        {
            var dto = new StockUpdateDto();
            _mockService.Setup(s => s.AddStockAsync(dto))
                .ReturnsAsync(new StockDto());

            var result = await _controller.AddStock(dto);

            Assert.IsType<OkObjectResult>(result.Result);
        }

        [Fact]
        public async Task RemoveStock_ReturnsOk_WhenSuccessful()
        {
            var dto = new StockUpdateDto();
            _mockService.Setup(s => s.RemoveStockAsync(dto)).ReturnsAsync(true);

            var result = await _controller.RemoveStock(dto);

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public async Task RemoveStock_ReturnsBadRequest_WhenFailed()
        {
            var dto = new StockUpdateDto();
            _mockService.Setup(s => s.RemoveStockAsync(dto)).ReturnsAsync(false);

            var result = await _controller.RemoveStock(dto);

            Assert.IsType<BadRequestObjectResult>(result);
        }
    }
}
