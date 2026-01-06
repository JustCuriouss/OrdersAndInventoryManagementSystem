using Moq;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.API.Controllers;
using OrderManagement.Core.Interfaces;
using OrderManagement.Core.DTOs;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using System;

namespace OrderManagement.Test.Controllers
{
    public class FulfillmentsControllerTests
    {
        private readonly Mock<IFulfillmentService> _mockService;
        private readonly FulfillmentController _controller;

        public FulfillmentsControllerTests()
        {
            _mockService = new Mock<IFulfillmentService>();
            _controller = new FulfillmentController(_mockService.Object);

            var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[] {
                new Claim(ClaimTypes.NameIdentifier, "user1"),
                new Claim("UserId", "user1")
            }, "mock"));

            _controller.ControllerContext = new ControllerContext()
            {
                HttpContext = new DefaultHttpContext() { User = user }
            };
        }

        [Fact]
        public async Task AssignWarehouse_ReturnsOk_WhenSuccessful()
        {
            var dto = new AssignWarehouseDto { OrderId = 1, WarehouseId = 1 };
            _mockService.Setup(s => s.AssignOrderToWarehouseAsync(1, 1)).ReturnsAsync(true);

            var result = await _controller.AssignWarehouse(dto);

            Assert.IsType<OkObjectResult>(result);
        }

         [Fact]
        public async Task AssignWarehouse_ReturnsNotFound_WhenFailed()
        {
            var dto = new AssignWarehouseDto { OrderId = 1, WarehouseId = 1 };
            _mockService.Setup(s => s.AssignOrderToWarehouseAsync(1, 1)).ReturnsAsync(false);

            var result = await _controller.AssignWarehouse(dto);

            var notFoundResult = Assert.IsType<NotFoundObjectResult>(result);
            Assert.Equal("Order not found", notFoundResult.Value);
        }

        [Fact]
        public async Task AutoAssign_ReturnsOk_WhenSuccessful()
        {
            _mockService.Setup(s => s.AutoAssignOrderAsync(1)).ReturnsAsync(true);

            var result = await _controller.AutoAssign(1);

            Assert.IsType<OkObjectResult>(result);
        }

         [Fact]
        public async Task AutoAssign_ReturnsBadRequest_WhenFailed()
        {
            _mockService.Setup(s => s.AutoAssignOrderAsync(1)).ReturnsAsync(false);

            var result = await _controller.AutoAssign(1);

            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task RejectOrder_ReturnsOk_WhenSuccessful()
        {
            var dto = new RejectOrderDto { Reason = "Damaged" };
            _mockService.Setup(s => s.RejectOrderAsync(1, "Damaged")).ReturnsAsync(true);

            var result = await _controller.RejectOrder(1, dto);

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public async Task CancelOrder_ReturnsOk_WhenSuccessful()
        {
            _mockService.Setup(s => s.CancelOrderAsync(1, "user1")).ReturnsAsync(true);

            var result = await _controller.CancelOrder(1);

            Assert.IsType<OkObjectResult>(result);
        }
        
        [Fact]
        public async Task CancelOrder_ReturnsNotFound_WhenOrderNotFound()
        {
             _mockService.Setup(s => s.CancelOrderAsync(1, "user1")).ReturnsAsync(false);

            var result = await _controller.CancelOrder(1);

            Assert.IsType<NotFoundObjectResult>(result);
        }

        [Fact]
        public async Task CancelOrder_ReturnsForbid_WhenUnauthorizedAccess()
        {
             _mockService.Setup(s => s.CancelOrderAsync(1, "user1")).ThrowsAsync(new UnauthorizedAccessException());

            var result = await _controller.CancelOrder(1);

            Assert.IsType<ForbidResult>(result);
        }
    }
}
