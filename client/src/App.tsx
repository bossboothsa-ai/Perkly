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
    return <Redirect to="/login" />;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Endpoints */}
      <Route path="/" component={() => <Redirect to="/login" />} />
      <Route path="/login" component={AuthPage} />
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
