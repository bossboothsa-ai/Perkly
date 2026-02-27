import { useState, useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { usePublicBusiness } from "@/hooks/use-business";
import { useCreateCustomer } from "@/hooks/use-customers";
import { Loader2, Coffee, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function JoinPage() {
  const [match, params] = useRoute("/join/:businessId");
  const businessId = match && params?.businessId ? parseInt(params.businessId) : null;
  
  const { data: business, isLoading: loadingBusiness } = usePublicBusiness(businessId);
  const { mutateAsync: join, isPending } = useCreateCustomer();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    birthday: "",
  });

  // Auto-redirect if already joined this business recently
  useEffect(() => {
    if (businessId) {
      const existingId = localStorage.getItem(`loyalty_customer_${businessId}`);
      if (existingId) {
        setLocation(`/card/${existingId}`);
      }
    }
  }, [businessId, setLocation]);

  if (loadingBusiness) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mb-4">
          <Coffee className="w-8 h-8 text-muted-foreground" />
        </div>
        <h1 className="text-2xl font-display font-bold mb-2">Business Not Found</h1>
        <p className="text-muted-foreground">This loyalty program link appears to be invalid.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const customer = await join({
        businessId: business.id,
        ...formData
      });
      localStorage.setItem(`loyalty_customer_${business.id}`, customer.id);
      toast({ title: "Welcome!", description: "You've successfully joined the rewards program." });
      setLocation(`/card/${customer.id}`);
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative Blob */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/4 pointer-events-none" />
      
      <div className="w-full max-w-md bg-card/60 backdrop-blur-xl rounded-[2rem] p-8 shadow-2xl border border-white/40 relative z-10">
        
        <div className="flex justify-center mb-6">
          {business.logoUrl ? (
            <img src={business.logoUrl} alt={business.name} className="w-24 h-24 rounded-2xl object-cover shadow-md border-4 border-white" />
          ) : (
            <div className="w-24 h-24 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-md border-4 border-white">
              <Coffee className="w-12 h-12" />
            </div>
          )}
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-foreground leading-tight mb-2">
            Join {business.name} Rewards
          </h1>
          <div className="inline-flex items-center justify-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold">
            <Sparkles className="w-4 h-4" />
            Earn a {business.rewardDescription}!
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5 text-foreground ml-1">Full Name</label>
            <input
              required
              type="text"
              placeholder="Jane Doe"
              className="w-full px-5 py-4 rounded-2xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium shadow-sm"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5 text-foreground ml-1">Phone Number</label>
            <input
              required
              type="tel"
              placeholder="(555) 123-4567"
              className="w-full px-5 py-4 rounded-2xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium shadow-sm"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-1.5 text-foreground ml-1">Birthday (Optional)</label>
            <input
              type="date"
              className="w-full px-5 py-4 rounded-2xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium shadow-sm text-foreground"
              value={formData.birthday}
              onChange={(e) => setFormData({ ...formData, birthday: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full mt-4 py-4 rounded-2xl bg-primary text-primary-foreground font-bold text-lg shadow-xl shadow-primary/30 hover:shadow-2xl hover:-translate-y-1 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Get My Card"}
          </button>
        </form>
      </div>
    </div>
  );
}
