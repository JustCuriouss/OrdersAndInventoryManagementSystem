using Moq;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.API.Controllers;
using OrderManagement.Core.Interfaces;
using OrderManagement.Core.DTOs;
using OrderManagement.Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using System;

namespace OrderManagement.Test.Controllers
{
    public class OrdersControllerTests
    {
        private readonly Mock<IOrderService> _mockService;
        private readonly OrdersController _controller;

        public OrdersControllerTests()
        {
            _mockService = new Mock<IOrderService>();
            _controller = new OrdersController(_mockService.Object);

             var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[] {
                new Claim(ClaimTypes.NameIdentifier, "user1"),
            }, "mock"));

            _controller.ControllerContext = new ControllerContext()
            {
                HttpContext = new DefaultHttpContext() { User = user }
            };
        }

        [Fact]
        public async Task PlaceCustomerOrder_ReturnsCreatedAtAction_WhenSuccessful()
        {
            var dto = new CreateCustomerOrderDto();
            var order = new OrderDto { OrderId = 1 };
            _mockService.Setup(s => s.CreateOrderForUserAsync("user1", dto))
                .ReturnsAsync(order);

            var result = await _controller.PlaceCustomerOrder(dto);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(OrdersController.GetById), createdResult.ActionName);
        }

        [Fact]
        public async Task PlaceCustomerOrder_ReturnsBadRequest_WhenFailed()
        {
            var dto = new CreateCustomerOrderDto();
            _mockService.Setup(s => s.CreateOrderForUserAsync("user1", dto))
                .ThrowsAsync(new Exception("Error"));

            var result = await _controller.PlaceCustomerOrder(dto);

            Assert.IsType<BadRequestObjectResult>(result.Result);
        }

        [Fact]
        public async Task PlaceGuestOrder_ReturnsCreatedAtAction_WhenSuccessful()
        {
            var dto = new CreateGuestOrderDto();
             var order = new OrderDto { OrderId = 1 };
            _mockService.Setup(s => s.CreateOrderForGuestAsync(dto))
                .ReturnsAsync(order);

            var result = await _controller.PlaceGuestOrder(dto);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
             Assert.Equal(nameof(OrdersController.GetById), createdResult.ActionName);
        }

        [Fact]
        public async Task GetById_ReturnsNotFound_WhenNotFound()
        {
            _mockService.Setup(s => s.GetOrderByIdAsync(1)).ReturnsAsync((OrderDto)null);

            var result = await _controller.GetById(1);

            Assert.IsType<NotFoundResult>(result.Result);
        }

        [Fact]
        public async Task UpdateStatus_ReturnsOk_WhenSuccessful()
        {
            var dto = new UpdateOrderStatusDto { Status = "Approved" };
            _mockService.Setup(s => s.UpdateOrderStatusAsync(1, OrderStatus.Approved)).ReturnsAsync(true);

            var result = await _controller.UpdateStatus(1, dto);

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public async Task UpdateStatus_ReturnsBadRequest_WhenStatusInvalid()
        {
             var dto = new UpdateOrderStatusDto { Status = "Invalid" };
             
             var result = await _controller.UpdateStatus(1, dto);

             Assert.IsType<BadRequestObjectResult>(result);
        }
    }
}
