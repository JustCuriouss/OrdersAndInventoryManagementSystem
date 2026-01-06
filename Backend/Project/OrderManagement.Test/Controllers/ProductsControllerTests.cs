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
    public class ProductsControllerTests
    {
        private readonly Mock<IProductService> _mockService;
        private readonly ProductsController _controller;

        public ProductsControllerTests()
        {
            _mockService = new Mock<IProductService>();
            _controller = new ProductsController(_mockService.Object);
        }

        [Fact]
        public async Task GetById_ReturnsNotFound_WhenNotFound()
        {
            _mockService.Setup(s => s.GetByIdAsync(1))
                .ReturnsAsync((ProductDto)null);

            var result = await _controller.GetById(1);

            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task Create_ReturnsCreatedAtAction()
        {
            var dto = new CreateProductDto();
            var product = new ProductDto { ProductId = 1 };
            _mockService.Setup(s => s.CreateAsync(dto))
                .ReturnsAsync(product);

            var result = await _controller.Create(dto);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(ProductsController.GetById), createdResult.ActionName);
        }

        [Fact]
        public async Task Update_ReturnsNotFound_WhenFailed()
        {
            var dto = new CreateProductDto();
            _mockService.Setup(s => s.UpdateAsync(1, dto)).ReturnsAsync(false);

            var result = await _controller.Update(1, dto);

            Assert.IsType<NotFoundResult>(result);
        }

        [Fact]
        public async Task ToggleStatus_ReturnsNotFound_WhenFailed()
        {
            _mockService.Setup(s => s.ToggleActiveStatusAsync(1)).ReturnsAsync(false);

            var result = await _controller.ToggleStatus(1);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}
