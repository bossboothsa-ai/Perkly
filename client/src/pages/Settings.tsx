import { MerchantLayout } from "@/components/Layout";
import { useAuth } from "@/hooks/use-auth";
import { useUpdateBusiness } from "@/hooks/use-business";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export function SettingsPage() {
  const { user, logout } = useAuth();
  const { mutateAsync: update, isPending } = useUpdateBusiness();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    name: "",
    logoUrl: "",
    visitsRequired: 10,
    rewardDescription: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        logoUrl: user.logoUrl || "",
        visitsRequired: user.visitsRequired,
        rewardDescription: user.rewardDescription,
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    try {
      await update({
        id: user.id,
        updates: {
          ...formData,
          visitsRequired: Number(formData.visitsRequired),
        }
      });
      toast({ title: "Settings Saved", description: "Your business details have been updated." });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/login");
  };

  return (
    <MerchantLayout title="Settings">
      <div className="max-w-2xl bg-card rounded-3xl p-6 md:p-8 border border-border shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <h3 className="text-xl font-display font-bold border-b border-border/50 pb-2 mb-4">Business Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-foreground">Business Name</label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-foreground">Logo URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://example.com/logo.png"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium text-sm"
                  value={formData.logoUrl}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-display font-bold border-b border-border/50 pb-2 mb-4 mt-8">Loyalty Program</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5 text-foreground">Visits Required for Reward</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="50"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium"
                  value={formData.visitsRequired}
                  onChange={(e) => setFormData({ ...formData, visitsRequired: parseInt(e.target.value) })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5 text-foreground">Reward Description</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Free Coffee"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none font-medium"
                  value={formData.rewardDescription}
                  onChange={(e) => setFormData({ ...formData, rewardDescription: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex flex-col md:flex-row gap-4 items-center justify-between border-t border-border/50">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full md:w-auto px-6 py-3 rounded-xl flex items-center justify-center gap-2 text-destructive hover:bg-destructive/10 font-bold transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
            
            <button
              type="submit"
              disabled={isPending}
              className="w-full md:w-auto px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </MerchantLayout>
  );
}
