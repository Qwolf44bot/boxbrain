import { useInventoryStore } from "@/lib/store";
import { Link, useRoute, useLocation as useWouterLocation } from "wouter";
import { Plus, ArrowRight, LayoutGrid, Pencil, Trash2, MoreVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLocation, useRooms } from "@/lib/hooks";

export default function LocationDetail() {
  const [match, params] = useRoute("/locations/:id");
  const { containers, addRoomFromAPI, updateRoom, deleteRoom } = useInventoryStore();
  const { toast } = useToast();
  const [_, setRouterLocation] = useWouterLocation();
  const queryClient = useQueryClient();

  // Fetch location and rooms from API
  const { data: location, isLoading: isLoadingLocation } = useLocation(params?.id);
  const { data: apiRooms, isLoading: isLoadingRooms } = useRooms(params?.id);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<{ id: string; name: string; description?: string } | null>(null);
  const [roomName, setRoomName] = useState("");
  const [roomDescription, setRoomDescription] = useState("");

  const locationRooms = (apiRooms || []).sort((a, b) => a.sort_order - b.sort_order);

  if (!match) return null;

  if (isLoadingLocation) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!location) return <div>Location not found</div>;

  const handleAddRoom = async () => {
    if (!roomName.trim()) {
      toast({ title: "Error", description: "Room name is required", variant: "destructive" });
      return;
    }
    try {
      const newRoom = await api.rooms.create({
        location_id: params.id!,
        name: roomName.trim(),
        description: roomDescription.trim() || null,
        sort_order: locationRooms.length
      });
      addRoomFromAPI({
        ...newRoom,
        description: newRoom.description || undefined,
        created_at: newRoom.created_at.toString()
      });
      queryClient.invalidateQueries({ queryKey: ['rooms', params?.id] });
      toast({ title: "Room created", description: `"${roomName}" has been added.` });
      setRoomName("");
      setRoomDescription("");
      setIsAddDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to create room", variant: "destructive" });
    }
  };

  const handleEditRoom = async () => {
    if (!selectedRoom || !roomName.trim()) {
      toast({ title: "Error", description: "Room name is required", variant: "destructive" });
      return;
    }
    try {
      await api.rooms.update(selectedRoom.id, {
        name: roomName.trim(),
        description: roomDescription.trim() || undefined
      });
      updateRoom(selectedRoom.id, {
        name: roomName.trim(),
        description: roomDescription.trim() || undefined
      });
      queryClient.invalidateQueries({ queryKey: ['rooms', params?.id] });
      toast({ title: "Room updated", description: `Room renamed to "${roomName}".` });
      setRoomName("");
      setRoomDescription("");
      setSelectedRoom(null);
      setIsEditDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update room", variant: "destructive" });
    }
  };

  const handleDeleteRoom = async () => {
    if (!selectedRoom) return;
    const roomContainers = containers.filter(c => c.room_id === selectedRoom.id);
    try {
      await api.rooms.delete(selectedRoom.id);
      deleteRoom(selectedRoom.id);
      queryClient.invalidateQueries({ queryKey: ['rooms', params?.id] });
      toast({ 
        title: "Room deleted", 
        description: `"${selectedRoom.name}" and ${roomContainers.length} container(s) have been removed.` 
      });
      setSelectedRoom(null);
      setIsDeleteDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete room", variant: "destructive" });
    }
  };

  const openEditDialog = (room: { id: string; name: string; description?: string | null }) => {
    setSelectedRoom({ id: room.id, name: room.name, description: room.description || undefined });
    setRoomName(room.name);
    setRoomDescription(room.description || "");
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (room: { id: string; name: string }) => {
    setSelectedRoom(room);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/locations">Locations</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{location.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">{location.name}</h1>
          <p className="text-zinc-400">{location.address}</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => {
            setRoomName("");
            setRoomDescription("");
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-room"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Room
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locationRooms.map((room) => {
          const roomContainers = containers.filter(c => c.room_id === room.id);
          
          return (
            <div key={room.id} className="group bg-card border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 hover:shadow-lg transition-all h-full flex flex-col" data-testid={`card-room-${room.id}`}>
              <div className="p-6 flex-1">
                <div className="flex justify-between items-start mb-3">
                  <Link href={`/locations/${location.id}/rooms/${room.id}`}>
                    <div className="flex items-center gap-3 cursor-pointer">
                      <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                        <LayoutGrid className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">{room.name}</h3>
                      </div>
                    </div>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white" data-testid={`button-room-menu-${room.id}`}>
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                      <DropdownMenuItem 
                        onClick={() => openEditDialog(room)}
                        className="cursor-pointer"
                        data-testid={`button-edit-room-${room.id}`}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => openDeleteDialog(room)}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                        data-testid={`button-delete-room-${room.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <p className="text-sm text-zinc-500 mb-4 line-clamp-2">{room.description || "No description"}</p>
                
              </div>
              <Link href={`/locations/${location.id}/rooms/${room.id}`}>
                <div className="px-6 py-4 bg-zinc-900/30 border-t border-zinc-800/50 flex items-center justify-between cursor-pointer hover:bg-zinc-900/50 transition-colors">
                  <span className="text-sm font-medium text-zinc-400">
                    {roomContainers.length} {roomContainers.length === 1 ? 'Container' : 'Containers'}
                  </span>
                  <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                </div>
              </Link>
            </div>
          );
        })}
        
        <button 
          onClick={() => {
            setRoomName("");
            setRoomDescription("");
            setIsAddDialogOpen(true);
          }}
          className="border border-dashed border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center text-zinc-500 hover:bg-zinc-900/50 hover:text-white hover:border-zinc-700 transition-all min-h-[180px]"
          data-testid="button-add-room-card"
        >
          <Plus className="w-8 h-8 mb-2 opacity-50" />
          <span className="font-medium">Create New Room</span>
        </button>
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add New Room</DialogTitle>
            <DialogDescription>Create a new room in {location.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="room-name">Room Name</Label>
              <Input
                id="room-name"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="e.g., Garage, Basement, Master Bedroom"
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-room-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="room-description">Description (optional)</Label>
              <Textarea
                id="room-description"
                value={roomDescription}
                onChange={(e) => setRoomDescription(e.target.value)}
                placeholder="Add any notes about this room..."
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-room-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} data-testid="button-cancel-add-room">
              Cancel
            </Button>
            <Button onClick={handleAddRoom} className="bg-blue-600 hover:bg-blue-700" data-testid="button-confirm-add-room">
              Add Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Room</DialogTitle>
            <DialogDescription>Change the name or description of this room</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-room-name">Room Name</Label>
              <Input
                id="edit-room-name"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-room-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-room-description">Description (optional)</Label>
              <Textarea
                id="edit-room-description"
                value={roomDescription}
                onChange={(e) => setRoomDescription(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-room-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} data-testid="button-cancel-edit-room">
              Cancel
            </Button>
            <Button onClick={handleEditRoom} className="bg-blue-600 hover:bg-blue-700" data-testid="button-confirm-edit-room">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Delete Room</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedRoom?.name}"? This will also delete all containers and items inside it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} data-testid="button-cancel-delete-room">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteRoom} data-testid="button-confirm-delete-room">
              Delete Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
