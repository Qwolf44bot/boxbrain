import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-background font-sans text-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden relative pb-20 md:pb-0">
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}