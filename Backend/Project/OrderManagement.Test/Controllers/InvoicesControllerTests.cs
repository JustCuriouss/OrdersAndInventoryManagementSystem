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
    public class InvoicesControllerTests
    {
        private readonly Mock<IInvoiceService> _mockService;
        private readonly InvoicesController _controller;

        public InvoicesControllerTests()
        {
            _mockService = new Mock<IInvoiceService>();
            _controller = new InvoicesController(_mockService.Object);

             var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[] {
                new Claim(ClaimTypes.NameIdentifier, "user1"),
            }, "mock"));

            _controller.ControllerContext = new ControllerContext()
            {
                HttpContext = new DefaultHttpContext() { User = user }
            };
        }

        [Fact]
        public async Task Generate_ReturnsCreatedAtAction_WhenSuccessful()
        {
            var invoice = new InvoiceDto { InvoiceId = 1 };
            _mockService.Setup(s => s.GenerateInvoiceAsync(1)).ReturnsAsync(invoice);

            var result = await _controller.Generate(1);

            var createdResult = Assert.IsType<CreatedAtActionResult>(result.Result);
            Assert.Equal(nameof(InvoicesController.GetById), createdResult.ActionName);
        }

        [Fact]
        public async Task Generate_ReturnsBadRequest_WhenExceptionThrown()
        {
            _mockService.Setup(s => s.GenerateInvoiceAsync(1)).ThrowsAsync(new Exception("Error"));

            var result = await _controller.Generate(1);

            Assert.IsType<BadRequestObjectResult>(result.Result);
        }

         [Fact]
        public async Task GetByOrderId_ReturnsNotFound_WhenNotFound()
        {
            _mockService.Setup(s => s.GetInvoiceByOrderIdAsync(1))
                .ReturnsAsync((InvoiceDto)null);

            var result = await _controller.GetByOrderId(1);

            Assert.IsType<NotFoundObjectResult>(result.Result);
        }

        [Fact]
        public async Task PayOrder_ReturnsOk_WhenSuccessful()
        {
            _mockService.Setup(s => s.MarkAsPaidAsync(1)).ReturnsAsync(true);

            var result = await _controller.PayOrder(1);

            Assert.IsType<OkObjectResult>(result);
        }

        [Fact]
        public async Task PayOrder_ReturnsNotFound_WhenFailed()
        {
            _mockService.Setup(s => s.MarkAsPaidAsync(1)).ReturnsAsync(false);

            var result = await _controller.PayOrder(1);

            Assert.IsType<NotFoundResult>(result);
        }

         [Fact]
        public async Task GetById_ReturnsNotFound_WhenNotFound()
        {
            _mockService.Setup(s => s.GetInvoiceByIdAsync(1)).ReturnsAsync((InvoiceDto)null);

            var result = await _controller.GetById(1);

            Assert.IsType<NotFoundResult>(result.Result);
        }

         [Fact]
        public async Task GetMyInvoices_ReturnsUnauthorized_WhenUserClaimMissing()
        {
             _controller.ControllerContext = new ControllerContext()
            {
                HttpContext = new DefaultHttpContext() { User = new ClaimsPrincipal(new ClaimsIdentity()) }
            };

            var result = await _controller.GetMyInvoices();

            Assert.IsType<UnauthorizedResult>(result.Result);
        }
    }
}
