using Microsoft.EntityFrameworkCore;
using SubscriptionTracker.Model.Domain;

namespace SubscriptionTracker.Data
{
    public class SubsDbContext :DbContext
    {
        public SubsDbContext(DbContextOptions dbContextOptions): base(dbContextOptions)
        {

        }

        public DbSet<Subscriptions> Subscriptions {get;set;}
        public DbSet<Categories> Categories {get;set;}
        public DbSet<BillingCycles> BillingCycles {get;set;}
        public DbSet<Users> Users {get;set;}
    }
}
