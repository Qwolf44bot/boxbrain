import { useInventoryStore } from "@/lib/store";
import { Link, useRoute } from "wouter";
import { Plus, Search, ArrowLeft, Package, QrCode, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Badge } from "@/components/ui/badge";
import QRCode from "qrcode";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useContainer, useRoom, useLocation, useItems } from "@/lib/hooks";

export default function ContainerDetail() {
  const [match, params] = useRoute("/containers/:id");
  const [qrUrl, setQrUrl] = useState<string>("");

  // Fetch container from API
  const { data: container, isLoading: isLoadingContainer } = useContainer(params?.id);
  const { data: room, isLoading: isLoadingRoom } = useRoom(container?.room_id);
  const { data: location, isLoading: isLoadingLocation } = useLocation(room?.location_id);
  const { data: containerItems } = useItems(params?.id);

  // Generate QR
  useEffect(() => {
    if (container) {
        QRCode.toDataURL(`https://vault.ai/c/${container.id}`)
            .then((url: string) => setQrUrl(url))
            .catch((err: Error) => console.error(err));
    }
  }, [container]);

  const items = containerItems || [];

  if (!match) return null;

  if (isLoadingContainer || isLoadingRoom || isLoadingLocation) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!container || !room || !location) return <div>Container not found</div>;

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      
      {/* Breadcrumbs */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/locations">Locations</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/locations/${location.id}`}>{location.name}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href={`/locations/${location.id}/rooms/${room.id}`}>{room.name}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{container.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="bg-card border border-zinc-800 rounded-xl p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-white tracking-tight">{container.name}</h1>
                <Badge variant="secondary" className="font-mono">{container.label_text}</Badge>
              </div>
              <p className="text-zinc-400 capitalize">{container.container_type} • {container.color} • {container.size || "Standard Size"}</p>
            </div>
            
            <div className="flex gap-3">
                 <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="border-zinc-700 text-zinc-300">
                            <QrCode className="w-4 h-4 mr-2" />
                            QR Code
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-zinc-900 border-zinc-800">
                        <DialogHeader>
                            <DialogTitle className="text-white">Container QR Code</DialogTitle>
                        </DialogHeader>
                        <div className="flex flex-col items-center justify-center p-8 space-y-4">
                            <div className="bg-white p-4 rounded-xl">
                                {qrUrl && <img src={qrUrl} alt="QR Code" className="w-48 h-48" />}
                            </div>
                            <p className="text-zinc-400 text-center text-sm">Print this and stick it on your container to scan it later.</p>
                            <Button className="w-full">Print Label</Button>
                        </div>
                    </DialogContent>
                </Dialog>

                <Link href="/scan">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                    </Button>
                </Link>
            </div>
          </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
        <Input placeholder="Search within container..." className="pl-9 bg-zinc-900/50 border-zinc-800" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item) => (
           <Link key={item.id} href={`/item/${item.id}`}>
            <div className="group cursor-pointer bg-card border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 hover:shadow-lg transition-all">
                <div className="aspect-square bg-zinc-900 relative">
                    {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-700">
                            <Package className="w-10 h-10" />
                        </div>
                    )}
                    <div className="absolute top-2 right-2">
                        {item.quantity > 1 && <Badge className="bg-black/70 backdrop-blur">x{item.quantity}</Badge>}
                    </div>
                </div>
                <div className="p-4">
                    <h3 className="font-bold text-white truncate">{item.name}</h3>
                    <div className="flex justify-between items-center mt-2">
                        <span className="text-xs text-zinc-500">{item.category}</span>
                        {item.ai_confidence && item.ai_confidence > 0.8 && (
                            <span className="w-2 h-2 rounded-full bg-green-500" title="High AI Confidence"></span>
                        )}
                    </div>
                </div>
            </div>
           </Link>
        ))}
         {items.length === 0 && (
            <div className="col-span-full py-12 text-center text-zinc-500">
                This container is empty.
            </div>
        )}
      </div>
    </div>
  );
}