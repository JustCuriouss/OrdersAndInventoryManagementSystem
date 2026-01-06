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
    public class UsersControllerTests
    {
        private readonly Mock<IUserService> _mockService;
        private readonly UsersController _controller;

        public UsersControllerTests()
        {
            _mockService = new Mock<IUserService>();
            _controller = new UsersController(_mockService.Object);
        }

        [Fact]
        public async Task ChangeRole_ReturnsBadRequest_WhenFailed()
        {
            var dto = new ChangeRoleDto { Role = "Admin" };
            _mockService.Setup(s => s.ChangeUserRoleAsync("user1", "Admin")).ReturnsAsync(false);

            var result = await _controller.ChangeRole("user1", dto);

            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task DeactivateUser_ReturnsBadRequest_WhenFailed()
        {
             _mockService.Setup(s => s.DeactivateUserAsync("user1")).ReturnsAsync(false);

            var result = await _controller.DeactivateUser("user1");

            Assert.IsType<BadRequestObjectResult>(result);
        }

        [Fact]
        public async Task ReactivateUser_ReturnsBadRequest_WhenFailed()
        {
            _mockService.Setup(s => s.ReactivateUserAsync("user1")).ReturnsAsync(false);

            var result = await _controller.ReactivateUser("user1");

            Assert.IsType<BadRequestObjectResult>(result);
        }
    }
}
