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
    public class WarehousesControllerTests
    {
        private readonly Mock<IWarehouseService> _mockService;
        private readonly WarehousesController _controller;

        public WarehousesControllerTests()
        {
            _mockService = new Mock<IWarehouseService>();
            _controller = new WarehousesController(_mockService.Object);
        }

        [Fact]
        public async Task GetById_ReturnsNotFound_WhenNotFound()
        {
            _mockService.Setup(s => s.GetByIdAsync(1))
                .ReturnsAsync((WarehouseDto)null);

            var result = await _controller.GetById(1);

            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task Create_ReturnsCreatedAtAction()
        {
            var dto = new CreateWarehouseDto();
            var warehouse = new WarehouseDto { WarehouseId = 1 };
            _mockService.Setup(s => s.CreateAsync(dto))
                .ReturnsAsync(warehouse);

            var result = await _controller.Create(dto);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(WarehousesController.GetById), createdResult.ActionName);
        }

        [Fact]
        public async Task Update_ReturnsNotFound_WhenFailed()
        {
            var dto = new CreateWarehouseDto();
            _mockService.Setup(s => s.UpdateAsync(1, dto)).ReturnsAsync(false);

            var result = await _controller.Update(1, dto);

            Assert.IsType<NotFoundResult>(result);
        }

        [Fact]
        public async Task Delete_ReturnsNotFound_WhenFailed()
        {
            _mockService.Setup(s => s.DeleteAsync(1)).ReturnsAsync(false);

            var result = await _controller.Delete(1);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}
