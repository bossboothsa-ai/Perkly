import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AuthPage } from "@/pages/Auth";
import { Dashboard } from "@/pages/Dashboard";
import { ScanPage } from "@/pages/Scan";
import { CustomersPage } from "@/pages/Customers";
import { SettingsPage } from "@/pages/Settings";
import { JoinPage } from "@/pages/Join";
import { CardPage } from "@/pages/Card";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Protected Route Wrapper for Merchant App
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }
  
  if (!user) {
    return <Redirect to="/staff" />;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Endpoints */}
      <Route path="/" component={() => <Redirect to="/staff" />} />
      <Route path="/staff" component={AuthPage} />
      <Route path="/customer" component={() => (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Welcome to Perkly</h1>
            <p className="text-muted-foreground">Please use a join link from a merchant to get started.</p>
          </div>
        </div>
      )} />
      <Route path="/join/:businessId" component={JoinPage} />
      <Route path="/card/:customerId" component={CardPage} />
      
      {/* Merchant Endpoints */}
      <Route path="/dashboard" component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path="/scan" component={() => <ProtectedRoute component={ScanPage} />} />
      <Route path="/customers" component={() => <ProtectedRoute component={CustomersPage} />} />
      <Route path="/settings" component={() => <ProtectedRoute component={SettingsPage} />} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
