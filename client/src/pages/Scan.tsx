import { useState, useEffect } from "react";
import { MerchantLayout } from "@/components/Layout";
import { Scanner } from "@yudiel/react-qr-scanner";
import { useScanCustomer, useRedeemReward } from "@/hooks/use-customers";
import { Loader2, CheckCircle2, Gift, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ScanPage() {
  const [scannedId, setScannedId] = useState<string | null>(null);
  const { mutateAsync: scan, isPending: isScanning } = useScanCustomer();
  const { mutateAsync: redeem, isPending: isRedeeming } = useRedeemReward();
  const { toast } = useToast();
  
  const [resultData, setResultData] = useState<any>(null);

  const handleScan = async (text: string) => {
    if (scannedId || isScanning) return; // Prevent double scans
    setScannedId(text);
    
    try {
      console.log("Attempting to scan customerId:", text);
      const data = await scan({ customerId: text.trim().toUpperCase() });
      setResultData(data);
      if (navigator.vibrate) navigator.vibrate([200]); // Haptic feedback!
      toast({
        title: "Scan Successful",
        description: data.message,
      });
    } catch (err: any) {
      toast({
        title: "Scan Failed",
        description: err.message,
        variant: "destructive",
      });
      setTimeout(() => setScannedId(null), 2000); // Reset after error
    }
  };

  const handleRedeem = async () => {
    if (!scannedId) return;
    try {
      const data = await redeem({ customerId: scannedId });
      setResultData({ ...resultData, isRewardAvailable: false, message: data.message });
      toast({
        title: "Reward Redeemed!",
        description: data.message,
      });
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]); 
    } catch (err: any) {
      toast({
        title: "Redemption Failed",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const resetScanner = () => {
    setScannedId(null);
    setResultData(null);
  };

  return (
    <MerchantLayout title="Scan QR">
      <div className="max-w-md mx-auto">
        {!scannedId ? (
          <div className="rounded-3xl overflow-hidden shadow-2xl bg-card border-4 border-card relative">
            <div className="absolute inset-0 border-2 border-primary/50 z-10 pointer-events-none mix-blend-overlay"></div>
            <Scanner
              onScan={(result) => {
                if (result && result.length > 0) {
                  const rawValue = result[0].rawValue;
                  console.log("Scanned QR:", rawValue);
                  handleScan(rawValue);
                }
              }}
              onError={(error) => console.log(error?.message)}
              components={{ audio: false }}
            />
            <div className="absolute bottom-4 left-0 right-0 text-center z-20">
              <span className="bg-background/90 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                Point camera at customer's card
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-card rounded-3xl p-8 border border-border shadow-xl text-center relative overflow-hidden">
            {isScanning ? (
              <div className="py-12 flex flex-col items-center">
                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                <h3 className="text-xl font-display font-bold">Processing Scan...</h3>
              </div>
            ) : resultData ? (
              <div className="animate-in fade-in zoom-in duration-300">
                <button onClick={resetScanner} className="absolute top-4 right-4 p-2 bg-secondary rounded-full text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>

                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                
                <h3 className="text-2xl font-display font-bold mb-1">{resultData.customer.name}</h3>
                <p className="text-muted-foreground mb-6 font-medium">{resultData.message}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="bg-secondary/50 rounded-2xl p-4">
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Total Visits</p>
                    <p className="text-2xl font-bold text-foreground">{resultData.customer.visitsCount}</p>
                  </div>
                  <div className="bg-secondary/50 rounded-2xl p-4">
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">Rewards</p>
                    <p className="text-2xl font-bold text-foreground">{resultData.customer.rewardsRedeemed}</p>
                  </div>
                </div>

                {resultData.isRewardAvailable ? (
                  <button
                    onClick={handleRedeem}
                    disabled={isRedeeming}
                    className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg shadow-primary/25 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isRedeeming ? <Loader2 className="w-6 h-6 animate-spin" /> : <Gift className="w-6 h-6" />}
                    Redeem Reward Now
                  </button>
                ) : (
                  <button
                    onClick={resetScanner}
                    className="w-full py-4 rounded-xl bg-secondary text-secondary-foreground font-bold text-lg hover:bg-secondary/80 transition-colors"
                  >
                    Scan Next Customer
                  </button>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </MerchantLayout>
  );
}
