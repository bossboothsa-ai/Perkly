import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Coffee, QrCode, Users, Settings } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

interface LayoutProps {
  children: ReactNode;
  title: string;
}

export function MerchantLayout({ children, title }: LayoutProps) {
  const [location] = useLocation();
  const { user } = useAuth();

  if (!user) return <>{children}</>;

  const navItems = [
    { href: "/dashboard", icon: Coffee, label: "Home" },
    { href: "/scan", icon: QrCode, label: "Scan" },
    { href: "/customers", icon: Users, label: "Customers" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:flex">
      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-panel border-t border-border/50 z-50 px-6 py-3 pb-safe flex justify-between items-center">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 group">
              <div className={`p-2 rounded-xl transition-all duration-300 ${isActive ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'}`}>
                <item.icon className="w-6 h-6" />
              </div>
              <span className={`text-[10px] font-medium transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Desktop Sidebar (Minimalist) */}
      <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border/50 min-h-screen px-6 py-8 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <Coffee className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-xl tracking-tight">LoyaltyApp</h2>
        </div>
        
        <div className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${isActive ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'text-muted-foreground hover:bg-primary/10 hover:text-primary'}`}>
                <item.icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full">
        <header className="px-6 py-6 md:py-8">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground tracking-tight">{title}</h1>
        </header>
        <div className="px-6 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
