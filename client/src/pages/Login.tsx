import { useState } from "react";
import { useLocation } from "wouter";
import { useInventoryStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [_, setLocation] = useLocation();
  const { login } = useInventoryStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const endpoint = isSignup ? "/api/auth/signup" : "/api/auth/login";
      const body = isSignup ? { email, password, name } : { email, password };
      
      const res = await apiRequest("POST", endpoint, body);
      const data = await res.json();
      
      login(data.email);
      
      // Wait for auth to be confirmed before navigating (fixes race condition)
      const authUser = await queryClient.fetchQuery({
        queryKey: ["auth", "me"],
        queryFn: async () => {
          const res = await fetch("/api/auth/me", { credentials: "include" });
          if (res.status === 401) return null;
          if (!res.ok) throw new Error("Failed to check auth");
          return res.json();
        },
        staleTime: 0,
      });
      
      if (!authUser) {
        throw new Error("Session could not be established. Please try again.");
      }
      
      await queryClient.invalidateQueries({ queryKey: ["credits"] });
      
      toast({
        title: isSignup ? "Account created!" : "Welcome back!",
        description: isSignup ? `You have ${data.credits} free credits to start` : "Successfully logged in",
      });
      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/50 backdrop-blur-sm">
        <CardHeader className="space-y-4 text-center pb-8">
          <img 
            src="/logo.png" 
            alt="Box Brain Logo" 
            className="mx-auto w-14 h-14 rounded-xl mb-2"
          />
          <div className="space-y-2">
            <CardTitle className="text-2xl font-bold text-white">
              {isSignup ? "Create account" : "Welcome back"}
            </CardTitle>
            <CardDescription className="text-zinc-400">
              {isSignup ? "Sign up to start organizing your stuff" : "Enter your credentials to access Box Brain"}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Your Name"
                  className="bg-zinc-950/50 border-zinc-800 focus:border-primary focus:ring-primary/20"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={isSignup}
                  data-testid="input-name"
                />
              </div>
            )}
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email"
                className="bg-zinc-950/50 border-zinc-800 focus:border-primary focus:ring-primary/20"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                data-testid="input-email"
              />
            </div>
            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Password"
                className="bg-zinc-950/50 border-zinc-800 focus:border-primary focus:ring-primary/20"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                data-testid="input-password"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11"
              disabled={isLoading}
              data-testid="button-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {isSignup ? "Creating account..." : "Signing in..."}
                </>
              ) : (
                isSignup ? "Create Account" : "Sign In"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 text-center text-sm text-zinc-500">
          {!isSignup && (
            <span 
              className="text-primary cursor-pointer hover:underline"
              onClick={() => setLocation("/forgot-password")}
            >
              Forgot your password?
            </span>
          )}
          <p>
            {isSignup ? "Already have an account? " : "Don't have an account? "}
            <span 
              className="text-primary cursor-pointer hover:underline"
              onClick={() => setIsSignup(!isSignup)}
              data-testid="link-toggle-auth"
            >
              {isSignup ? "Sign in" : "Sign up"}
            </span>
          </p>
          {isSignup && (
            <p className="text-xs text-zinc-600">
              Get 10 free credits when you sign up!
            </p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
