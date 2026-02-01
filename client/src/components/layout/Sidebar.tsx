import { Link, useLocation } from "wouter";
import { Home, Search, ScanLine, Box, Settings, Users, Coins } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCredits } from "@/lib/hooks";

export function Sidebar() {
  const [location] = useLocation();
  const { data: creditsData, isLoading: creditsLoading } = useCredits();
  const credits = creditsData?.credits ?? 0;

  const navItems = [
    { icon: Home, label: "Dashboard", path: "/dashboard" },
    { icon: Search, label: "Find Items", path: "/search" },
    { icon: Box, label: "Inventory", path: "/locations" },
    { icon: ScanLine, label: "Add Item", path: "/scan" },
    { icon: Users, label: "Members", path: "/members" },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 h-screen bg-background border-r border-border sticky top-0">
      <div className="p-6 flex items-center gap-3 mb-4">
        <img 
          src="/logo.png" 
          alt="Box Brain Logo" 
          className="w-10 h-10 rounded-lg shrink-0"
        />
        <div className="flex flex-col">
            <h1 className="font-bold text-xl tracking-tight text-white leading-none">Box Brain</h1>
            <span className="text-[10px] text-primary font-medium tracking-wider">INTELLIGENT STORAGE</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer",
                  isActive
                    ? "bg-white/10 text-white border border-white/5"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-zinc-400")} />
                {item.label}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto space-y-2">
        <Link href="/settings">
          <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-yellow-900/20 border border-yellow-700/30 cursor-pointer hover:bg-yellow-900/30 transition-colors">
            <div className="flex items-center gap-3">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-sm font-medium text-yellow-400">Credits</span>
            </div>
            <span className="text-sm font-bold text-yellow-400" data-testid="text-sidebar-credits">
              {creditsLoading ? "..." : credits}
            </span>
          </div>
        </Link>
        <Link href="/settings">
            <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer transition-colors">
                <Settings className="w-5 h-5" />
                Settings
            </div>
        </Link>
      </div>
    </div>
  );
}