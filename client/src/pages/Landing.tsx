import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Zap, Search, Brain } from "lucide-react";

export default function Landing() {
  const [_, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-1">
             <img 
               src="/logo.png" 
               alt="Box Brain Logo" 
               className="w-8 h-8 rounded-lg shrink-0"
             />
            <span className="font-bold text-xl tracking-tight text-white">
              Box Brain
            </span>
          </div>
          <div className="flex gap-4">
            <Link href="/login">
              <Button variant="ghost" className="text-zinc-400 hover:text-white">Log in</Button>
            </Link>
            <Link href="/login">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="py-20 md:py-32 px-4 text-center">
          <div className="container mx-auto max-w-4xl space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
              <Brain className="w-4 h-4" />
              <span>AI-Powered Inventory Intelligence</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white bg-clip-text text-transparent bg-gradient-to-b from-white to-white/60">
              Give your storage <br /> a <span className="text-primary">brain</span>.
            </h1>
            
            <p className="text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              Box Brain uses advanced computer vision to index your physical world. 
              Find anything instantly, track household inventory, and organize your life with AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/login">
                <Button size="lg" className="h-14 px-8 text-lg bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full">
                  Start Cataloging Free
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-zinc-700 text-white hover:bg-white/5">
                  View Demo
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 bg-zinc-900/30 border-t border-zinc-800">
            <div className="container mx-auto px-4 grid md:grid-cols-3 gap-8">
                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-primary/30 transition-colors group">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform">
                        <Zap className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Instant Capture</h3>
                    <p className="text-zinc-400">Take a photo of any item or box. Our AI identifies contents, brands, and categories automatically.</p>
                </div>
                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-primary/30 transition-colors group">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4 text-purple-500 group-hover:scale-110 transition-transform">
                        <Search className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Natural Search</h3>
                    <p className="text-zinc-400">Ask "Where are my winter gloves?" and get the exact bin location instantly.</p>
                </div>
                <div className="p-6 rounded-2xl bg-zinc-900/50 border border-zinc-800/50 hover:border-primary/30 transition-colors group">
                    <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center mb-4 text-green-500 group-hover:scale-110 transition-transform">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Private & Secure</h3>
                    <p className="text-zinc-400">Your inventory data is encrypted and private. Share specific locations with family members securely.</p>
                </div>
            </div>
        </section>
      </main>

      <footer className="py-8 border-t border-zinc-800 text-center text-zinc-500 text-sm">
        <p>© 2025 Box Brain. All rights reserved.</p>
      </footer>
    </div>
  );
}