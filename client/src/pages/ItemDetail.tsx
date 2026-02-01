import { useRoute, Link } from "wouter";
import { ArrowRight, Tag, Calendar, Edit, Trash2, Box, Users, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { useItem, useAllContainers, useAllRooms, useLocations, useMembers } from "@/lib/hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function ItemDetail() {
  const [match, params] = useRoute("/item/:id");
  const { data: item, isLoading } = useItem(params?.id);
  const { data: containers = [] } = useAllContainers();
  const { data: rooms = [] } = useAllRooms();
  const { data: locations = [] } = useLocations();
  const { data: members = [] } = useMembers();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const deleteItemMutation = useMutation({
    mutationFn: (id: string) => api.items.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
    },
  });

  if (!match) return null;

  if (isLoading) {
    return (
        <div className="p-8 text-center text-white">
            <div className="animate-pulse">Loading item...</div>
        </div>
    );
  }
  
  if (!item) {
    return (
        <div className="p-8 text-center text-white">
            <h2 className="text-xl font-bold">Item not found</h2>
            <Link href="/" className="text-blue-500 hover:underline mt-4 block">Return Home</Link>
        </div>
    );
  }

  const container = containers.find(c => c.id === item.container_id);
  const room = rooms.find(r => r.id === container?.room_id);
  const location = locations.find(l => l.id === room?.location_id);
  const itemMembers = members.filter(m => item.member_ids?.includes(m.id));

  const handleDelete = () => {
    deleteItemMutation.mutate(item.id, {
      onSuccess: () => {
        toast({
            title: "Item deleted",
            description: "The item has been removed from inventory."
        });
        window.history.back();
      }
    });
  };

  return (
    <div className="bg-background min-h-full animate-in slide-in-from-right-10 duration-300 pb-20">
        
        {/* Breadcrumb Header */}
        <div className="px-4 py-4 md:px-8 border-b border-zinc-800">
             <Breadcrumb>
                <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                {location && (
                    <>
                        <BreadcrumbItem>
                            <BreadcrumbLink href={`/locations/${location.id}`}>{location.name}</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </>
                )}
                 {room && (
                    <>
                        <BreadcrumbItem>
                            <BreadcrumbLink href={`/locations/${location?.id}/rooms/${room.id}`}>{room.name}</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </>
                )}
                {container && (
                     <>
                        <BreadcrumbItem>
                            <BreadcrumbLink href={`/containers/${container.id}`}>{container.name}</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                    </>
                )}
                <BreadcrumbItem>
                    <BreadcrumbPage className="text-white">{item.name}</BreadcrumbPage>
                </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
        </div>

        <div className="max-w-5xl mx-auto p-4 md:p-8 grid md:grid-cols-2 gap-8">
            {/* Left Column: Image */}
            <div className="space-y-4">
                <div className="aspect-square bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl relative">
                    {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center">
                            <Box className="w-20 h-20 text-zinc-700" />
                        </div>
                    )}
                    
                    {item.ai_confidence && (
                         <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${item.ai_confidence > 0.8 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                            AI Confidence: {Math.round(item.ai_confidence * 100)}%
                        </div>
                    )}
                </div>

                {/* Attributes Grid */}
                 <div className="grid grid-cols-2 gap-3">
                    {Object.entries(item.attributes || {}).map(([key, value]) => (
                        <div key={key} className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                            <span className="text-xs text-zinc-500 uppercase font-semibold">{key}</span>
                            <p className="text-white font-medium capitalize truncate">{value}</p>
                        </div>
                    ))}
                     <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800">
                        <span className="text-xs text-zinc-500 uppercase font-semibold">Quantity</span>
                        <p className="text-white font-medium">{item.quantity}</p>
                    </div>
                </div>
            </div>

            {/* Right Column: Details */}
            <div className="space-y-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <Badge className="bg-blue-600 hover:bg-blue-700 border-0">{item.category}</Badge>
                        {item.subcategory && <Badge variant="outline" className="border-zinc-700 text-zinc-400">{item.subcategory}</Badge>}
                        {item.age_range && <Badge variant="outline" className="border-zinc-700 text-zinc-400 capitalize">{item.age_range}</Badge>}
                    </div>
                    <h1 className="text-4xl font-bold text-white tracking-tight mb-4">{item.name}</h1>
                    <p className="text-zinc-400 text-lg leading-relaxed">{item.description}</p>
                </div>
                
                {item.personal_notes && (
                    <div className="bg-blue-900/10 border border-blue-900/30 rounded-xl p-4 flex gap-3">
                        <StickyNote className="w-5 h-5 text-blue-400 shrink-0" />
                        <div>
                            <h4 className="text-sm font-semibold text-blue-400 mb-1">Personal Note</h4>
                            <p className="text-sm text-blue-200/80">{item.personal_notes}</p>
                        </div>
                    </div>
                )}

                {/* Tagged Members */}
                {itemMembers.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                            <Users className="w-4 h-4" /> Tagged Members
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {itemMembers.map(member => (
                                <div key={member.id} className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 rounded-full border border-zinc-800">
                                     <div className={cn("w-5 h-5 rounded-full", member.avatar_color)}></div>
                                     <span className="text-white text-sm">{member.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {(item.ai_tags?.length > 0 || item.seasonal_tags?.length > 0) && (
                    <div className="space-y-4">
                        <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider flex items-center gap-2">
                            <Tag className="w-4 h-4" /> Tags
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {item.seasonal_tags?.map(tag => (
                                <Badge key={tag} className="px-3 py-1.5 bg-purple-900/30 text-purple-300 border border-purple-800 hover:bg-purple-900/50">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {tag}
                                </Badge>
                            ))}
                            {item.ai_tags?.map(tag => (
                                <Badge key={tag} variant="secondary" className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-0">
                                    #{tag}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Location</h3>
                    <div className="bg-zinc-900/30 border border-zinc-800 rounded-xl p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                            <Box className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <p className="text-white font-semibold">{container?.name}</p>
                            <div className="flex items-center text-sm text-zinc-500 mt-1">
                                <span className="capitalize">{container?.container_type}</span>
                                <span className="mx-2">•</span>
                                <span>{location?.name}</span>
                                <span className="mx-2">/</span>
                                <span>{room?.name}</span>
                            </div>
                        </div>
                         <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-white">
                            <ArrowRight className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
                
                 <div className="flex gap-4 pt-4">
                    <Button variant="outline" className="flex-1 border-zinc-700 text-white hover:bg-zinc-800 h-12">
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Item
                    </Button>
                    <Button variant="destructive" className="flex-1 h-12 bg-red-900/20 text-red-400 hover:bg-red-900/40 border border-red-900/50" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                    </Button>
                </div>
                
                <p className="text-xs text-center text-zinc-600">
                    Last accessed {format(new Date(item.last_accessed), 'MMMM d, yyyy')}
                </p>
            </div>
        </div>
    </div>
  );
}