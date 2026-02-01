import { useEffect } from "react";
import { Settings as SettingsIcon, User, Wallet, Palette, Database, Shield, LogOut, Plus, CreditCard, Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useSearch } from "wouter";
import { useCredits, useCreditPackages, useCreateCheckout, useClaimTestCredits, useAuth } from "@/lib/hooks";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";

export default function Settings() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const searchString = useSearch();
  
  const { data: creditsData, isLoading: creditsLoading, refetch: refetchCredits } = useCredits();
  const { data: packages } = useCreditPackages();
  const { data: authData, refetch: refetchAuth } = useAuth();
  const createCheckout = useCreateCheckout();
  const claimTestCredits = useClaimTestCredits();
  
  const [showAddFunds, setShowAddFunds] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchString);
    if (params.get("payment") === "success") {
      const credits = params.get("credits");
      toast({ 
        title: "Payment received!", 
        description: `${credits} credits will be added to your account shortly.` 
      });
      refetchCredits();
      window.history.replaceState({}, "", "/settings");
    } else if (params.get("payment") === "cancelled") {
      toast({ 
        title: "Payment cancelled", 
        description: "No charges were made.",
        variant: "destructive"
      });
      window.history.replaceState({}, "", "/settings");
    }
  }, [searchString, toast, refetchCredits]);

  const handleLogout = () => {
    localStorage.removeItem("boxbrain_user");
    toast({ title: "Logged out", description: "You have been logged out successfully." });
    setLocation("/login");
  };

  const handleSave = () => {
    toast({ title: "Settings saved", description: "Your preferences have been updated." });
  };

  const handlePurchase = async () => {
    if (!selectedPackage) return;
    
    try {
      const result = await createCheckout.mutateAsync(selectedPackage);
      if (result.url) {
        window.location.href = result.url;
      }
    } catch (error: any) {
      toast({ 
        title: "Payment error", 
        description: error.message || "Could not create checkout session",
        variant: "destructive"
      });
    }
  };

  const handleClaimTestCredits = async () => {
    try {
      await claimTestCredits.mutateAsync();
      await refetchAuth();
      toast({ title: "Credits added", description: "100 test credits have been added to your account." });
      setShowAddFunds(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };
  
  const testCreditsClaimed = authData?.user?.test_credits_claimed ?? false;

  const credits = creditsData?.credits ?? 0;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-4xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          <SettingsIcon className="w-8 h-8" />
          Settings
        </h1>
        <p className="text-zinc-400 mt-1">Manage your account and app preferences.</p>
      </div>

      <div className="space-y-6">
        <Card className="bg-gradient-to-br from-yellow-900/20 to-amber-900/10 border-yellow-700/30">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Coins className="w-5 h-5 text-yellow-400" />
              Credits & Balance
            </CardTitle>
            <CardDescription>Each scan uses 1 credit. Purchase more to keep scanning.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-zinc-400">Current Balance</p>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-yellow-400" data-testid="text-credits-balance">
                    {creditsLoading ? "..." : credits}
                  </span>
                  <span className="text-zinc-400">credits</span>
                </div>
                <p className="text-xs text-zinc-500 mt-1">
                  ~{credits} scans remaining
                </p>
              </div>
              <Button 
                onClick={() => setShowAddFunds(true)}
                className="bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
                data-testid="button-add-funds"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Funds
              </Button>
            </div>
            
            {credits < 10 && (
              <div className="bg-red-900/20 border border-red-900/30 rounded-lg p-3">
                <p className="text-red-400 text-sm font-medium">Low balance warning</p>
                <p className="text-red-400/70 text-xs">You're running low on credits. Add more to continue scanning items.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <User className="w-5 h-5 text-blue-400" />
              Account
            </CardTitle>
            <CardDescription>Manage your account information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-zinc-400">Display Name</Label>
                <Input defaultValue="Demo User" className="bg-zinc-900 border-zinc-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-zinc-400">Email</Label>
                <Input defaultValue="demo@boxbrain.tech" className="bg-zinc-900 border-zinc-800" disabled />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Palette className="w-5 h-5 text-purple-400" />
              Appearance
            </CardTitle>
            <CardDescription>Customize how Box Brain looks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">Dark Mode</Label>
                <p className="text-sm text-zinc-500">Use dark theme (always on)</p>
              </div>
              <Switch checked={true} disabled />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-zinc-800">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-green-400" />
              Data
            </CardTitle>
            <CardDescription>Manage your inventory data.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-white">Export Data</Label>
                <p className="text-sm text-zinc-500">Download your inventory as JSON</p>
              </div>
              <Button variant="outline" size="sm" className="border-zinc-700">
                Export
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-red-900/30">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-red-400" />
              Account Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button 
              variant="destructive" 
              className="bg-red-900/20 text-red-400 hover:bg-red-900/40 border border-red-900/50"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Log Out
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
          Save Changes
        </Button>
      </div>

      <Dialog open={showAddFunds} onOpenChange={setShowAddFunds}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-yellow-400" />
              Add Credits
            </DialogTitle>
            <DialogDescription>
              Choose a credit package. Each credit equals one item scan.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            {packages?.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setSelectedPackage(pkg.id)}
                className={`w-full p-4 rounded-lg border-2 text-left transition-all ${
                  selectedPackage === pkg.id
                    ? "border-yellow-500 bg-yellow-900/20"
                    : "border-zinc-700 bg-zinc-800/50 hover:border-zinc-600"
                }`}
                data-testid={`button-package-${pkg.id}`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-white font-semibold">{pkg.credits} Credits</p>
                    <p className="text-zinc-400 text-sm">${(pkg.amount / 100).toFixed(2)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-medium">
                      ${((pkg.amount / 100) / pkg.credits).toFixed(3)}/scan
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button 
              onClick={handlePurchase}
              disabled={!selectedPackage || createCheckout.isPending}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
              data-testid="button-purchase"
            >
              <Wallet className="w-4 h-4 mr-2" />
              {createCheckout.isPending ? "Processing..." : "Purchase with Card"}
            </Button>
            {!testCreditsClaimed && (
              <Button 
                onClick={handleClaimTestCredits}
                variant="outline"
                className="w-full border-zinc-700"
                disabled={claimTestCredits.isPending}
                data-testid="button-claim-test-credits"
              >
                Claim 100 Test Credits (One-Time)
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
