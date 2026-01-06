using Moq;
using Xunit;
using Microsoft.AspNetCore.Mvc;
using OrderManagement.API.Controllers;
using OrderManagement.Core.Interfaces;
using OrderManagement.Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace OrderManagement.Test.Controllers
{
    public class NotificationsControllerTests
    {
        private readonly Mock<INotificationService> _mockService;
        private readonly NotificationsController _controller;

        public NotificationsControllerTests()
        {
            _mockService = new Mock<INotificationService>();
            _controller = new NotificationsController(_mockService.Object);
        }

        [Fact]
        public async Task MarkAsRead_ReturnsOk_WhenSuccessful()
        {
            _mockService.Setup(s => s.MarkAsRead(1)).ReturnsAsync(true);

            var result = await _controller.MarkAsRead(1);

            Assert.IsType<OkResult>(result);
        }

        [Fact]
        public async Task MarkAsRead_ReturnsNotFound_WhenFailed()
        {
            _mockService.Setup(s => s.MarkAsRead(1)).ReturnsAsync(false);

            var result = await _controller.MarkAsRead(1);

            Assert.IsType<NotFoundResult>(result);
        }
    }
}
