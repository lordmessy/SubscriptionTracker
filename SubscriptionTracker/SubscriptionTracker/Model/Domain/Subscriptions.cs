using System.ComponentModel.DataAnnotations.Schema;

namespace SubscriptionTracker.Model.Domain
{
    public class Subscriptions
    {
        public int Id { get; set; }
        public string Name {get; set;}
        public decimal Cost {get;set;}
        public DateOnly StartDate {get;set;}
        public bool IsActive {get;set;}
        public int CategoryId {get;set;}
        public int BillingCycleId {get;set;}
        public Guid UserId {get;set;}

        
        [ForeignKey("CategoryId")]        
        public Categories Categories {get;set;}
        [ForeignKey("BillingCycleId")]   
        public BillingCycles BillingCycles {get; set;}
        [ForeignKey("UserId")]
        public Users Users {get;set;}     
    }
}
