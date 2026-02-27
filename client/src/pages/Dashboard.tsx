import { MerchantLayout } from "@/components/Layout";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { QrCode, Users, Settings, Plus, Copy, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export function Dashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const joinLink = `${window.location.origin}/join/${user.id}`;

  const copyLink = () => {
    navigator.clipboard.writeText(joinLink);
    setCopied(true);
    toast({ title: "Link copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <MerchantLayout title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <button
          onClick={() => setLocation("/scan")}
          className="bg-gradient-to-br from-primary to-orange-400 p-6 rounded-3xl text-left text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-1 transition-all group"
        >
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-1">Scan Customer</h3>
          <p className="text-primary-foreground/80 font-medium">Add visits or redeem rewards</p>
        </button>

        <button
          onClick={() => setLocation("/customers")}
          className="bg-card p-6 rounded-3xl text-left border border-border/50 shadow-sm hover:shadow-md hover:border-border transition-all group"
        >
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-display font-bold mb-1 text-foreground">Customers</h3>
          <p className="text-muted-foreground font-medium">View and manage your loyalty members</p>
        </button>
      </div>

      <div className="bg-secondary/50 rounded-3xl p-6 border border-border/50">
        <h3 className="font-display font-bold text-xl mb-4 text-foreground">Grow your program</h3>
        <p className="text-muted-foreground mb-4 font-medium">Share this link with customers so they can join your loyalty program and get their digital card.</p>
        
        <div className="flex items-center gap-2 p-1 bg-background rounded-2xl border border-border">
          <input 
            type="text" 
            readOnly 
            value={joinLink} 
            className="flex-1 bg-transparent px-4 py-2 outline-none text-sm text-foreground font-medium truncate"
          />
          <button 
            onClick={copyLink}
            className="bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground p-3 rounded-xl transition-colors"
          >
            {copied ? <CheckCircle2 className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </MerchantLayout>
  );
}
