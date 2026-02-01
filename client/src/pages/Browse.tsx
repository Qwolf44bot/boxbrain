import { useInventoryStore } from "@/lib/store";
import { Link } from "wouter";
import { ChevronRight, Box, Home, Warehouse, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Browse() {
  const { locations, rooms, containers } = useInventoryStore();

  return (
    <div className="p-4 md:p-8 space-y-6 animate-in fade-in duration-500 max-w-7xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-white">Inventory Overview</h1>
        <p className="text-zinc-400">Browse your catalog by location.</p>
      </div>

      <div className="space-y-10">
        {locations.map((location) => (
            <div key={location.id} className="space-y-4">
                <Link href={`/locations/${location.id}`}>
                    <div className="flex items-center gap-3 text-xl font-bold text-white hover:text-blue-400 cursor-pointer transition-colors">
                        <Home className="w-6 h-6 text-blue-500" />
                        {location.name}
                        <ChevronRight className="w-5 h-5 text-zinc-600" />
                    </div>
                </Link>
                
                <div className="grid gap-8 pl-4 border-l-2 border-zinc-800 ml-3 py-2">
                    {rooms.filter(r => r.location_id === location.id).map(room => (
                        <div key={room.id} className="space-y-3">
                            <Link href={`/locations/${location.id}/rooms/${room.id}`}>
                                <div className="flex items-center gap-2 font-medium text-lg text-zinc-300 hover:text-white cursor-pointer transition-colors">
                                    <LayoutGrid className="w-4 h-4 text-zinc-500" />
                                    {room.name}
                                </div>
                            </Link>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                {containers.filter(c => c.room_id === room.id).map(container => (
                                    <Link key={container.id} href={`/containers/${container.id}`}>
                                        <div className="group flex items-center justify-between p-4 bg-zinc-900/50 border border-zinc-800 rounded-lg hover:border-blue-500/50 hover:bg-zinc-900 transition-all cursor-pointer">
                                            <div className="flex items-center gap-3">
                                                <div className={cn(
                                                    "w-10 h-10 rounded-md flex items-center justify-center text-white shadow-sm",
                                                    container.color === 'blue' ? 'bg-blue-600' :
                                                    container.color === 'red' ? 'bg-red-600' :
                                                    'bg-zinc-700'
                                                )}>
                                                    <Box className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <div className="font-medium text-white group-hover:text-blue-400 transition-colors">{container.name}</div>
                                                    <div className="text-xs text-zinc-500 capitalize">{container.container_type}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                                {containers.filter(c => c.room_id === room.id).length === 0 && (
                                    <div className="p-4 border border-dashed border-zinc-800 rounded-lg text-sm text-zinc-500 text-center">
                                        No containers in this room
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        ))}
      </div>
    </div>
  );
}