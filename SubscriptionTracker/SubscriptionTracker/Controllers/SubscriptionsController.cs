using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.VisualBasic;
using SubscriptionTracker.Data;
using SubscriptionTracker.Model.Domain;
using SubscriptionTracker.Model.DTO;
namespace SubscriptionTracker.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SubscriptionsController : ControllerBase
    {
        private readonly SubsDbContext _DbContext;
        public SubscriptionsController(SubsDbContext dbContext)
        {
            _DbContext = dbContext;
        }

        [HttpGet]
        [Route("{UserId:guid}")]
        public IActionResult GetAllSubscription(Guid UserId)
        {
            var Subscriptions = _DbContext.Subscriptions
                                .Include(s => s.Categories)
                                .Include(s => s.BillingCycles)
                                .Where(s => s.UserId == UserId)
                                .ToList();

           
            var result = new List<SubscriptionsDTO>();

            for(int i = 0; i < Subscriptions.Count; i++)
            {
                var dto = new SubscriptionsDTO
                {
                    UserId       = Subscriptions[i].UserId,
                    Name         = Subscriptions[i].Name,
                    Cost         = Subscriptions[i].Cost,
                    StartDate    = Subscriptions[i].StartDate,
                    IsActive     = Subscriptions[i].IsActive,
                    CategoryName = Subscriptions[i].Categories.Name,
                    BillingName  = Subscriptions[i].BillingCycles.Name
                };
                result.Add(dto);
            }
            return Ok(result);
        }
       //[HttpPost] 
    }
}
