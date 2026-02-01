import { useInventoryStore } from "@/lib/store";
import { Link, useRoute } from "wouter";
import { Plus, ArrowRight, Box, Pencil, Trash2, MoreVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator, BreadcrumbPage } from "@/components/ui/breadcrumb";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useLocation, useRoom, useContainers } from "@/lib/hooks";
import type { ContainerType } from "@/lib/store";

export default function RoomDetail() {
  const [match, params] = useRoute("/locations/:locationId/rooms/:roomId");
  const { items, addContainerFromAPI, updateContainer, deleteContainer } = useInventoryStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch location, room, and containers from API
  const { data: location, isLoading: isLoadingLocation } = useLocation(params?.locationId);
  const { data: room, isLoading: isLoadingRoom } = useRoom(params?.roomId);
  const { data: apiContainers } = useContainers(params?.roomId);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedContainer, setSelectedContainer] = useState<{ id: string; name: string; label_text?: string; container_type: ContainerType; notes?: string } | null>(null);
  
  const [containerName, setContainerName] = useState("");
  const [containerLabel, setContainerLabel] = useState("");
  const [containerType, setContainerType] = useState<ContainerType>("bin");
  const [containerNotes, setContainerNotes] = useState("");

  const roomContainers = apiContainers || [];

  if (!match) return null;

  if (isLoadingLocation || isLoadingRoom) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!location || !room) return <div>Room not found</div>;

  const handleAddContainer = async () => {
    if (!containerName.trim()) {
      toast({ title: "Error", description: "Container name is required", variant: "destructive" });
      return;
    }
    try {
      const newContainer = await api.containers.create({
        room_id: params.roomId!,
        name: containerName.trim(),
        label_text: containerLabel.trim() || null,
        container_type: containerType,
        notes: containerNotes.trim() || null,
        color: null,
        size: null,
        qr_code: null,
        image_url: null
      });
      addContainerFromAPI({
        ...newContainer,
        label_text: newContainer.label_text || undefined,
        notes: newContainer.notes || undefined,
        color: newContainer.color || undefined,
        size: newContainer.size || undefined,
        qr_code: newContainer.qr_code || undefined,
        image_url: newContainer.image_url || undefined,
        container_type: newContainer.container_type as ContainerType,
        created_at: newContainer.created_at.toString()
      });
      // Invalidate containers cache so the list refreshes
      queryClient.invalidateQueries({ queryKey: ['containers', params.roomId] });
      toast({ title: "Container created", description: `"${containerName}" has been added.` });
      resetForm();
      setIsAddDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to create container", variant: "destructive" });
    }
  };

  const handleEditContainer = async () => {
    if (!selectedContainer || !containerName.trim()) {
      toast({ title: "Error", description: "Container name is required", variant: "destructive" });
      return;
    }
    try {
      await api.containers.update(selectedContainer.id, {
        name: containerName.trim(),
        label_text: containerLabel.trim() || null,
        container_type: containerType,
        notes: containerNotes.trim() || null
      });
      updateContainer(selectedContainer.id, {
        name: containerName.trim(),
        label_text: containerLabel.trim() || undefined,
        container_type: containerType,
        notes: containerNotes.trim() || undefined
      });
      queryClient.invalidateQueries({ queryKey: ['containers', params?.roomId] });
      toast({ title: "Container updated", description: `Container renamed to "${containerName}".` });
      resetForm();
      setSelectedContainer(null);
      setIsEditDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update container", variant: "destructive" });
    }
  };

  const handleDeleteContainer = async () => {
    if (!selectedContainer) return;
    const containerItems = items.filter(i => i.container_id === selectedContainer.id);
    try {
      await api.containers.delete(selectedContainer.id);
      deleteContainer(selectedContainer.id);
      queryClient.invalidateQueries({ queryKey: ['containers', params?.roomId] });
      toast({ 
        title: "Container deleted", 
        description: `"${selectedContainer.name}" and ${containerItems.length} item(s) have been removed.` 
      });
      setSelectedContainer(null);
      setIsDeleteDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete container", variant: "destructive" });
    }
  };

  const resetForm = () => {
    setContainerName("");
    setContainerLabel("");
    setContainerType("bin");
    setContainerNotes("");
  };

  const openEditDialog = (container: { id: string; name: string; label_text?: string | null; container_type: string; notes?: string | null }) => {
    setSelectedContainer({
      id: container.id,
      name: container.name,
      label_text: container.label_text || undefined,
      container_type: container.container_type as ContainerType,
      notes: container.notes || undefined
    });
    setContainerName(container.name);
    setContainerLabel(container.label_text || "");
    setContainerType(container.container_type as ContainerType);
    setContainerNotes(container.notes || "");
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (container: { id: string; name: string }) => {
    setSelectedContainer(container as typeof selectedContainer);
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
            <BreadcrumbLink href={`/locations/${location.id}`}>{location.name}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{room.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">{room.name}</h1>
          <p className="text-zinc-400">{room.description}</p>
        </div>
        <Button 
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => {
            resetForm();
            setIsAddDialogOpen(true);
          }}
          data-testid="button-add-container"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Container
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {roomContainers.map((container) => {
          return (
            <div key={container.id} className="group bg-card border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 hover:shadow-lg transition-all h-full flex flex-col relative" data-testid={`card-container-${container.id}`}>
              {container.color && (
                <div className={cn("absolute top-0 left-0 w-1.5 h-full", 
                  container.color === 'blue' ? 'bg-blue-500' : 
                  container.color === 'red' ? 'bg-red-500' : 
                  container.color === 'green' ? 'bg-green-500' : 'bg-zinc-500'
                )}></div>
              )}
              
              <div className="p-5 flex-1 pl-6">
                <div className="flex justify-between items-start mb-3">
                  <Link href={`/containers/${container.id}`}>
                    <div className="flex items-center gap-3 cursor-pointer">
                      <div className="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                        <Box className="w-5 h-5" />
                      </div>
                    </div>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white" data-testid={`button-container-menu-${container.id}`}>
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                      <DropdownMenuItem 
                        onClick={() => openEditDialog(container)}
                        className="cursor-pointer"
                        data-testid={`button-edit-container-${container.id}`}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => openDeleteDialog(container)}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                        data-testid={`button-delete-container-${container.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                <Link href={`/containers/${container.id}`}>
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors mb-1 cursor-pointer">{container.name}</h3>
                </Link>
                <p className="text-sm text-zinc-500 mb-2 font-mono bg-zinc-900/50 inline-block px-2 py-0.5 rounded">{container.label_text}</p>
                
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs text-zinc-400 px-2 py-1 rounded bg-zinc-800 capitalize">{container.container_type}</span>
                </div>
              </div>
              
              <Link href={`/containers/${container.id}`}>
                <div className="px-5 py-3 bg-zinc-900/30 border-t border-zinc-800/50 flex items-center justify-between pl-6 cursor-pointer hover:bg-zinc-900/50 transition-colors">
                  <span className="text-sm font-medium text-zinc-400">
                    {container.item_count} {container.item_count === 1 ? 'Item' : 'Items'}
                  </span>
                  <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                </div>
              </Link>
            </div>
          );
        })}
        
        <button 
          onClick={() => {
            resetForm();
            setIsAddDialogOpen(true);
          }}
          className="border border-dashed border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center text-zinc-500 hover:bg-zinc-900/50 hover:text-white hover:border-zinc-700 transition-all min-h-[180px]"
          data-testid="button-add-container-card"
        >
          <Plus className="w-8 h-8 mb-2 opacity-50" />
          <span className="font-medium">Add Container</span>
        </button>
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Add New Container</DialogTitle>
            <DialogDescription>Create a new container in {room.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="container-name">Container Name</Label>
              <Input
                id="container-name"
                value={containerName}
                onChange={(e) => setContainerName(e.target.value)}
                placeholder="e.g., Holiday Bin, Tool Shelf"
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-container-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="container-label">Label (optional)</Label>
              <Input
                id="container-label"
                value={containerLabel}
                onChange={(e) => setContainerLabel(e.target.value)}
                placeholder="e.g., BIN-001, SHELF-A"
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-container-label"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="container-type">Type</Label>
              <Select value={containerType} onValueChange={(v) => setContainerType(v as ContainerType)}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700" data-testid="select-container-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="bin">Bin</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                  <SelectItem value="shelf">Shelf</SelectItem>
                  <SelectItem value="drawer">Drawer</SelectItem>
                  <SelectItem value="cabinet">Cabinet</SelectItem>
                  <SelectItem value="closet">Closet</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="container-notes">Notes (optional)</Label>
              <Textarea
                id="container-notes"
                value={containerNotes}
                onChange={(e) => setContainerNotes(e.target.value)}
                placeholder="Add any notes about this container..."
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-container-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} data-testid="button-cancel-add-container">
              Cancel
            </Button>
            <Button onClick={handleAddContainer} className="bg-blue-600 hover:bg-blue-700" data-testid="button-confirm-add-container">
              Add Container
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Container</DialogTitle>
            <DialogDescription>Change the name or details of this container</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-container-name">Container Name</Label>
              <Input
                id="edit-container-name"
                value={containerName}
                onChange={(e) => setContainerName(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-container-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-container-label">Label (optional)</Label>
              <Input
                id="edit-container-label"
                value={containerLabel}
                onChange={(e) => setContainerLabel(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-container-label"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-container-type">Type</Label>
              <Select value={containerType} onValueChange={(v) => setContainerType(v as ContainerType)}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700" data-testid="select-edit-container-type">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="bin">Bin</SelectItem>
                  <SelectItem value="box">Box</SelectItem>
                  <SelectItem value="shelf">Shelf</SelectItem>
                  <SelectItem value="drawer">Drawer</SelectItem>
                  <SelectItem value="cabinet">Cabinet</SelectItem>
                  <SelectItem value="closet">Closet</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-container-notes">Notes (optional)</Label>
              <Textarea
                id="edit-container-notes"
                value={containerNotes}
                onChange={(e) => setContainerNotes(e.target.value)}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-container-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} data-testid="button-cancel-edit-container">
              Cancel
            </Button>
            <Button onClick={handleEditContainer} className="bg-blue-600 hover:bg-blue-700" data-testid="button-confirm-edit-container">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Delete Container</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedContainer?.name}"? This will also delete all items inside it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} data-testid="button-cancel-delete-container">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteContainer} data-testid="button-confirm-delete-container">
              Delete Container
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
