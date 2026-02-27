import { MerchantLayout } from "@/components/Layout";
import { useCustomers } from "@/hooks/use-customers";
import { Search, User } from "lucide-react";
import { useState } from "react";
import { format } from "date-fns";

export function CustomersPage() {
  const [search, setSearch] = useState("");
  const { data: customers, isLoading } = useCustomers(search);

  return (
    <MerchantLayout title="Customers">
      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-4 rounded-2xl bg-card border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium shadow-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-card rounded-2xl animate-pulse border border-border" />
          ))}
        </div>
      ) : customers?.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-3xl border border-border border-dashed">
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-display font-bold mb-2 text-foreground">No customers found</h3>
          <p className="text-muted-foreground">Try adjusting your search or share your join link.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {customers?.map((customer) => (
            <div key={customer.id} className="flex items-center justify-between p-4 bg-card rounded-2xl border border-border/50 hover:shadow-md transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center font-display font-bold text-lg shrink-0 group-hover:scale-110 transition-transform">
                  {customer.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-foreground text-lg leading-tight">{customer.name}</h4>
                  <p className="text-sm text-muted-foreground font-medium">{customer.phone}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="bg-secondary px-3 py-1 rounded-lg inline-block mb-1">
                  <span className="text-xs font-bold text-foreground">{customer.visitsCount} Visits</span>
                </div>
                <p className="text-[10px] text-muted-foreground font-medium">
                  Joined {format(new Date(customer.createdAt!), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </MerchantLayout>
  );
}
