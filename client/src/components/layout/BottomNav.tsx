import { Link, useLocation } from "wouter";
import { Home, Search, ScanLine, Box, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Box, label: "Browse", path: "/browse" },
    { icon: ScanLine, label: "Scan", path: "/scan", isPrimary: true },
    { icon: Search, label: "Search", path: "/search" },
    { icon: Settings, label: "Settings", path: "/settings" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background/80 backdrop-blur-md pb-safe z-50 md:hidden">
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-200 cursor-pointer",
                  item.isPrimary
                    ? "bg-primary text-primary-foreground -mt-6 shadow-lg hover:scale-105 active:scale-95"
                    : "text-muted-foreground hover:text-foreground active:scale-95",
                  isActive && !item.isPrimary && "text-primary font-medium"
                )}
              >
                <item.icon
                  className={cn(
                    "w-6 h-6",
                    item.isPrimary ? "w-7 h-7" : ""
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
                {!item.isPrimary && (
                  <span className="text-[10px] mt-1">{item.label}</span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}