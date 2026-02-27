import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Coffee, ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AuthPage() {
  const [, setLocation] = useLocation();
  const { login, register, isLoggingIn, isRegistering } = useAuth();
  const { toast } = useToast();
  const [isLogin, setIsLogin] = useState(true);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await login({ email: formData.email, password: formData.password });
        setLocation("/dashboard");
      } else {
        await register(formData);
        setLocation("/dashboard");
      }
    } catch (err: any) {
      toast({
        title: "Authentication Failed",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  const isPending = isLoggingIn || isRegistering;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-primary/5 rounded-full blur-3xl" />

      <div className="w-full max-w-md bg-card/80 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/20 relative z-10">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-primary to-primary/70 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 transform rotate-3">
            <Coffee className="w-8 h-8 text-primary-foreground transform -rotate-3" />
          </div>
        </div>

        <h1 className="text-3xl font-display font-bold text-center mb-2 text-foreground">
          {isLogin ? "Welcome back" : "Create your shop"}
        </h1>
        <p className="text-center text-muted-foreground mb-8">
          {isLogin ? "Log in to manage your loyalty program" : "Start rewarding your best customers"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-semibold mb-1.5 text-foreground">Business Name</label>
              <input
                required
                type="text"
                placeholder="The Daily Grind"
                className="w-full px-4 py-3 rounded-xl bg-background border-2 border-transparent focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-semibold mb-1.5 text-foreground">Email</label>
            <input
              required
              type="email"
              placeholder="hello@shop.com"
              className="w-full px-4 py-3 rounded-xl bg-background border-2 border-transparent focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5 text-foreground">Password</label>
            <input
              required
              type="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-background border-2 border-transparent focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all outline-none"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full mt-6 flex items-center justify-center gap-2 py-4 rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? "Sign In" : "Get Started")}
            {!isPending && <ArrowRight className="w-5 h-5" />}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-semibold text-muted-foreground hover:text-primary transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}
