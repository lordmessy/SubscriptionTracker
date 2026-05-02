namespace SubscriptionTracker.Model.DTO
{
    public class SubscriptionsDTO
    {
        public string Name { get; set; }
        public decimal Cost { get; set; }
        public DateOnly StartDate { get; set; }
        public bool IsActive { get; set; }
        public Guid UserId { get; set; }
        public string CategoryName {get;set;}
        public string BillingName { get; set; }



    }
}
