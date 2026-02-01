import { useInventoryStore } from "@/lib/store";
import { Link } from "wouter";
import { Search, MapPin, ArrowRight, Plus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocations, useAllRooms, useAllContainers, useAllItems } from "@/lib/hooks";

export default function Dashboard() {
  const { searchQuery, setSearchQuery } = useInventoryStore();
  
  const { data: locations = [], isLoading: locationsLoading } = useLocations();
  const { data: rooms = [], isLoading: roomsLoading } = useAllRooms();
  const { data: containers = [], isLoading: containersLoading } = useAllContainers();
  const { data: items = [], isLoading: itemsLoading } = useAllItems();

  const isLoading = locationsLoading || roomsLoading || containersLoading || itemsLoading;
  const recentItems = items.slice(0, 4);

  return (
    <div className="p-4 md:p-10 space-y-10 animate-in fade-in duration-500 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-zinc-400">Welcome back. You have {items.length} items cataloged.</p>
        </div>
        <Link href="/scan">
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
                <Plus className="w-4 h-4 mr-2" />
                Scan Item
            </Button>
        </Link>
      </div>

      {/* AI Search Bar */}
      <div className="relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-zinc-900 rounded-xl blur opacity-25 group-hover:opacity-50 transition duration-500"></div>
        <div className="relative bg-zinc-900/50 border border-zinc-800 rounded-xl flex items-center p-1.5 focus-within:ring-2 focus-within:ring-blue-600/30 transition-all">
            <div className="pl-4 pr-3 text-zinc-500">
                <Search className="w-5 h-5" />
            </div>
            <Input 
                className="border-0 bg-transparent text-lg h-12 placeholder:text-zinc-600 focus-visible:ring-0 px-0"
                placeholder="Ask: 'Where are my kids winter gloves?'"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="hidden md:flex items-center gap-2 pr-4 text-xs text-zinc-600 font-medium">
                <span className="border border-zinc-800 rounded px-1.5 py-0.5 bg-zinc-900">⌘ K</span>
            </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
            { label: "LOCATIONS", value: locations.length },
            { label: "ROOMS", value: rooms.length },
            { label: "CONTAINERS", value: containers.length },
            { label: "TOTAL ITEMS", value: items.length }
        ].map((stat, i) => (
            <div key={i} className="bg-card border border-zinc-800/50 rounded-xl p-6 flex flex-col justify-between h-32 hover:bg-zinc-900/50 transition-colors">
                <span className="text-xs font-semibold text-zinc-500 tracking-wider">{stat.label}</span>
                <span className="text-3xl font-bold text-white">{stat.value}</span>
            </div>
        ))}
      </div>

      {/* Recently Added Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Recently Added</h2>
            <Link href="/browse" className="text-sm text-zinc-400 hover:text-white transition-colors">View all</Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentItems.map((item) => {
                const container = containers.find(c => c.id === item.container_id);
                const room = rooms.find(r => r.id === container?.room_id);
                const location = locations.find(l => l.id === room?.location_id);
                
                return (
                    <Link key={item.id} href={`/item/${item.id}`}>
                        <div className="group cursor-pointer bg-card border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 transition-all duration-300 hover:shadow-2xl hover:shadow-black/50">
                            {/* Image Area */}
                            <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-900 relative">
                                {item.image_url ? (
                                    <img src={item.image_url} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-zinc-700">
                                        No Image
                                    </div>
                                )}
                                <div className="absolute top-2 right-2">
                                     {item.quantity > 1 && (
                                        <Badge className="bg-black/60 backdrop-blur-md text-white border-0">x{item.quantity}</Badge>
                                     )}
                                </div>
                            </div>

                            {/* Content Area */}
                            <div className="p-5 space-y-4">
                                <div>
                                    <h3 className="font-semibold text-white truncate text-lg">{item.name}</h3>
                                    <p className="text-sm text-zinc-400 truncate mt-1">{item.description}</p>
                                </div>

                                {/* Tags */}
                                <div className="flex flex-wrap gap-1.5">
                                    {(item.ai_tags || []).slice(0, 2).map(tag => (
                                        <span key={tag} className="text-[10px] bg-zinc-800 text-zinc-300 px-2 py-1 rounded-md font-medium">
                                            #{tag}
                                        </span>
                                    ))}
                                    {(item.ai_tags || []).length > 2 && (
                                        <span className="text-[10px] text-zinc-500 px-1 py-1">+ {(item.ai_tags || []).length - 2}</span>
                                    )}
                                </div>

                                {/* Location Breadcrumbs */}
                                <div className="pt-3 border-t border-zinc-800/50 flex flex-col gap-1 text-xs text-zinc-500">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-zinc-600"></div>
                                        {container?.name}
                                    </div>
                                    <div className="flex items-center gap-1.5 pl-3 border-l border-zinc-800 ml-[3px]">
                                        <MapPin className="w-3 h-3" />
                                        {location?.name} • {room?.name}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Link>
                );
            })}
        </div>
      </div>

      {/* Quick Navigate */}
      <div className="space-y-6">
        <h2 className="text-xl font-semibold text-white">Quick Navigate</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {locations.map(loc => {
                const locRooms = rooms.filter(r => r.location_id === loc.id);
                const locContainers = containers.filter(c => locRooms.some(r => r.id === c.room_id));
                
                return (
                    <Link key={loc.id} href={`/locations/${loc.id}`}>
                        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 flex items-center justify-between cursor-pointer hover:bg-zinc-900 hover:border-zinc-700 transition-all group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-zinc-700 transition-colors">
                                    <MapPin className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white text-lg">{loc.name}</h3>
                                    <p className="text-sm text-zinc-500">{locRooms.length} Rooms • {locContainers.length} Containers</p>
                                </div>
                            </div>
                            <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                        </div>
                    </Link>
                );
            })}
        </div>
      </div>
    </div>
  );
}