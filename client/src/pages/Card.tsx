import { useRoute } from "wouter";
import { useCustomer } from "@/hooks/use-customers";
import { usePublicBusiness } from "@/hooks/use-business";
import { Loader2, Coffee, Gift, Trophy } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export function CardPage() {
  const [match, params] = useRoute("/card/:customerId");
  const customerId = match ? params?.customerId : null;

  const { data: customer, isLoading: loadingCustomer } = useCustomer(customerId || null);
  const { data: business, isLoading: loadingBusiness } = usePublicBusiness(customer?.businessId || null);

  if (loadingCustomer || loadingBusiness) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (!customer || !business) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="text-2xl font-display font-bold mb-2">Card Not Found</h1>
          <p className="text-muted-foreground">We couldn't locate your loyalty card.</p>
        </div>
      </div>
    );
  }

  const visits = customer.visitsCount % business.visitsRequired;
  const isRewardReady = visits === 0 && customer.visitsCount > 0 && (customer.visitsCount / business.visitsRequired > customer.rewardsRedeemed);
  // Actually, backend calculates if reward is available on scan. 
  // For visual representation, we'll show filled slots based on remainder.
  const displayVisits = isRewardReady ? business.visitsRequired : visits;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-sm mb-6 text-center">
        {business.logoUrl ? (
          <img src={business.logoUrl} alt={business.name} className="w-16 h-16 rounded-xl mx-auto mb-3 object-cover shadow-sm" />
        ) : (
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-xl flex items-center justify-center mx-auto mb-3">
            <Coffee className="w-8 h-8" />
          </div>
        )}
        <h1 className="text-2xl font-display font-bold text-foreground">{business.name}</h1>
        <p className="text-muted-foreground font-medium">Hello, {customer.name}!</p>
      </div>

      {/* The Digital Card */}
      <div className="w-full max-w-sm bg-gradient-to-br from-card to-secondary/30 rounded-[2.5rem] p-8 shadow-2xl border border-white/50 relative overflow-hidden mb-8 group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none transition-transform group-hover:scale-110" />
        
        <div className="bg-white p-6 rounded-3xl shadow-sm mb-8 inline-block mx-auto w-full relative">
          <div className="absolute -top-3 -right-3 bg-primary text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center shadow-lg transform rotate-12">
            <QrCodeIcon />
          </div>
          <QRCodeSVG 
            value={customer.id} 
            size={200}
            className="w-full h-auto"
            fgColor="hsl(var(--foreground))"
          />
        </div>

        <div className="text-center">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-1">Scan at Register</h2>
          <p className="text-xs text-muted-foreground/70">Show this code to earn a stamp</p>
        </div>
      </div>

      {/* Stamp Progress */}
      <div className="w-full max-w-sm bg-card rounded-3xl p-6 border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display font-bold text-xl flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            Your Stamps
          </h3>
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-sm font-bold">
            {displayVisits} / {business.visitsRequired}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-3 mb-6">
          {Array.from({ length: business.visitsRequired }).map((_, i) => (
            <div key={i} className={`stamp-slot ${i < displayVisits ? 'stamp-filled' : ''}`}>
              {i < displayVisits ? <Coffee className="w-6 h-6" /> : <span className="text-primary/20 font-bold">{i + 1}</span>}
            </div>
          ))}
        </div>

        {isRewardReady ? (
          <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-4 flex items-start gap-4 animate-in slide-in-from-bottom-2">
            <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-green-700">Reward Available!</h4>
              <p className="text-sm text-green-600 font-medium">You've earned a {business.rewardDescription.toLowerCase()}. Claim it now!</p>
            </div>
          </div>
        ) : (
          <div className="text-center p-4 bg-secondary/50 rounded-2xl">
            <p className="text-sm font-medium text-foreground">
              {business.visitsRequired - displayVisits} more visits to earn a <strong className="text-primary">{business.rewardDescription}</strong>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function QrCodeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round">
      <rect width="5" height="5" x="3" y="3" rx="1"/>
      <rect width="5" height="5" x="16" y="3" rx="1"/>
      <rect width="5" height="5" x="3" y="16" rx="1"/>
      <path d="M21 16h-3a2 2 0 0 0-2 2v3"/>
      <path d="M21 21v.01"/>
      <path d="M12 7v3a2 2 0 0 1-2 2H7"/>
      <path d="M3 12h.01"/>
      <path d="M12 3h.01"/>
      <path d="M12 16v.01"/>
      <path d="M16 12h1"/>
      <path d="M21 12v.01"/>
      <path d="M12 21v-1"/>
    </svg>
  );
}
