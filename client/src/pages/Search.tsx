import { Link } from "wouter";
import { Search, Package, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useMemo } from "react";
import { useAllItems, useAllContainers } from "@/lib/hooks";

export default function SearchPage() {
  const { data: items = [] } = useAllItems();
  const { data: containers = [] } = useAllContainers();
  const [localQuery, setLocalQuery] = useState("");
  
  const filteredItems = useMemo(() => {
    let result = items;
    
    if (localQuery.trim()) {
        const lowerQ = localQuery.toLowerCase();
        result = result.filter(item => 
            item.name.toLowerCase().includes(lowerQ) || 
            item.ai_tags?.some(t => t.toLowerCase().includes(lowerQ)) ||
            item.category?.toLowerCase().includes(lowerQ) ||
            item.brand?.toLowerCase().includes(lowerQ) ||
            item.color?.toLowerCase().includes(lowerQ) ||
            item.description?.toLowerCase().includes(lowerQ)
        );
    }
    
    return result;
  }, [items, localQuery]);

  return (
    <div className="p-4 md:p-8 space-y-6 h-full flex flex-col max-w-7xl mx-auto">
       <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-bold tracking-tight text-white">Find Items</h1>
            
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
                    <Input 
                        placeholder="Search items, tags, categories..." 
                        className="pl-9 h-10 bg-zinc-900/50 border-zinc-800 text-white"
                        value={localQuery}
                        onChange={(e) => setLocalQuery(e.target.value)}
                        autoFocus
                    />
                </div>
                <Button variant="outline" size="icon" className="border-zinc-800 hover:bg-zinc-800 text-zinc-400">
                    <Filter className="w-4 h-4" />
                </Button>
            </div>
       </div>

       <div className="flex-1 overflow-y-auto">
            <div className="text-sm text-zinc-500 mb-4">
                Found {filteredItems.length} items
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredItems.map(item => {
                     const container = containers.find(c => c.id === item.container_id);
                     return (
                        <Link key={item.id} href={`/item/${item.id}`}>
                            <Card className="hover:shadow-md transition-shadow cursor-pointer border-zinc-800 bg-card hover:border-zinc-700 flex overflow-hidden h-24">
                                <div className="w-24 bg-zinc-900 shrink-0 relative">
                                    {item.image_url ? (
                                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Package className="w-8 h-8 text-zinc-700" />
                                        </div>
                                    )}
                                </div>
                                <CardContent className="p-3 flex flex-col justify-center min-w-0">
                                    <h3 className="font-semibold truncate text-white">{item.name}</h3>
                                    <div className="text-xs text-zinc-500 truncate mb-2">
                                        {container?.name}
                                    </div>
                                    <div className="flex gap-1 overflow-hidden">
                                        {item.ai_tags?.slice(0, 2).map(tag => (
                                            <Badge key={tag} variant="outline" className="text-[10px] h-5 px-1 font-normal bg-zinc-800 text-zinc-400 border-0">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                     );
                })}
                
                {filteredItems.length === 0 && (
                    <div className="col-span-full py-20 text-center text-zinc-500">
                        <Package className="w-16 h-16 mx-auto opacity-20 mb-4" />
                        <p className="text-lg">No items found matching your search.</p>
                        <p className="text-sm mt-2">Try searching for generic terms like "gloves" or "tools"</p>
                    </div>
                )}
            </div>
       </div>
    </div>
  );
}