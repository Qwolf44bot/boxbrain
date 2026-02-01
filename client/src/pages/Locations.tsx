import { useInventoryStore } from "@/lib/store";
import { Link } from "wouter";
import { MapPin, Plus, ArrowRight, Home, Loader2, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocations, useAllRooms, useCreateLocation, useUpdateLocation, useDeleteLocation, useSyncLocation } from "@/lib/hooks";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

export default function Locations() {
  const { locations: storeLocations } = useInventoryStore();
  const { data: apiLocations, isLoading } = useLocations();
  const { data: apiRooms = [] } = useAllRooms();
  const createLocation = useCreateLocation();
  const updateLocation = useUpdateLocation();
  const deleteLocation = useDeleteLocation();
  const syncLocation = useSyncLocation();
  const { toast } = useToast();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<{ id: string; name: string; address?: string; notes?: string } | null>(null);
  const [formData, setFormData] = useState({ name: "", address: "", notes: "" });
  const [editFormData, setEditFormData] = useState({ name: "", address: "", notes: "" });
  
  // Use API data if available, otherwise fallback to store
  const locations = apiLocations && apiLocations.length > 0 ? apiLocations : storeLocations;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createLocation.mutateAsync(formData);
      setFormData({ name: "", address: "", notes: "" });
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Failed to create location:", error);
    }
  };

  const openEditDialog = (location: { id: string; name: string; address?: string | null; notes?: string | null }) => {
    setSelectedLocation({
      id: location.id,
      name: location.name,
      address: location.address || undefined,
      notes: location.notes || undefined
    });
    setEditFormData({
      name: location.name,
      address: location.address || "",
      notes: location.notes || ""
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (location: { id: string; name: string }) => {
    setSelectedLocation({ id: location.id, name: location.name });
    setIsDeleteDialogOpen(true);
  };

  const handleEditLocation = async () => {
    if (!selectedLocation || !editFormData.name.trim()) {
      toast({ title: "Error", description: "Location name is required", variant: "destructive" });
      return;
    }
    try {
      // First sync to make sure location exists in DB
      await syncLocation.mutateAsync({
        id: selectedLocation.id,
        name: selectedLocation.name,
        address: selectedLocation.address,
        notes: selectedLocation.notes
      });
      // Then update
      await updateLocation.mutateAsync({
        id: selectedLocation.id,
        data: {
          name: editFormData.name.trim(),
          address: editFormData.address.trim() || undefined,
          notes: editFormData.notes.trim() || undefined
        }
      });
      toast({ title: "Location updated", description: `Location renamed to "${editFormData.name}".` });
      setSelectedLocation(null);
      setIsEditDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to update location", variant: "destructive" });
    }
  };

  const handleDeleteLocation = async () => {
    if (!selectedLocation) return;
    const locationRooms = apiRooms.filter(r => r.location_id === selectedLocation.id);
    try {
      // First sync to make sure location exists in DB (might already be deleted)
      try {
        await syncLocation.mutateAsync({
          id: selectedLocation.id,
          name: selectedLocation.name,
          address: selectedLocation.address,
          notes: selectedLocation.notes
        });
      } catch (e) {
        // Location might not exist, that's fine
      }
      await deleteLocation.mutateAsync(selectedLocation.id);
      toast({ 
        title: "Location deleted", 
        description: `"${selectedLocation.name}" and ${locationRooms.length} room(s) have been removed.` 
      });
      setSelectedLocation(null);
      setIsDeleteDialogOpen(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to delete location", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Locations</h1>
          <p className="text-zinc-400">Manage your storage locations</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Add Location
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-zinc-900 border-zinc-800">
            <DialogHeader>
              <DialogTitle>Add New Location</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Home, Office, Storage Unit"
                  required
                  className="bg-zinc-950/50 border-zinc-800"
                />
              </div>
              <div>
                <Label htmlFor="address">Address (Optional)</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Main St"
                  className="bg-zinc-950/50 border-zinc-800"
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  className="bg-zinc-950/50 border-zinc-800"
                />
              </div>
              <Button type="submit" className="w-full" disabled={createLocation.isPending}>
                {createLocation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Location"
                )}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {locations.map((location) => {
          const locationRooms = apiRooms.filter(r => r.location_id === location.id);
          
          return (
            <div key={location.id} className="group bg-card border border-zinc-800 rounded-xl overflow-hidden hover:border-zinc-700 hover:shadow-lg transition-all" data-testid={`card-location-${location.id}`}>
              <Link href={`/locations/${location.id}`}>
                <div className="h-32 bg-zinc-900/50 relative overflow-hidden cursor-pointer">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500 via-transparent to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                        <div className="w-12 h-12 rounded-xl bg-zinc-800 flex items-center justify-center border border-zinc-700 shadow-xl text-white">
                            <Home className="w-6 h-6" />
                        </div>
                    </div>
                </div>
              </Link>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <Link href={`/locations/${location.id}`}>
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors cursor-pointer">{location.name}</h3>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-white" data-testid={`button-location-menu-${location.id}`}>
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-zinc-900 border-zinc-800">
                      <DropdownMenuItem 
                        onClick={() => openEditDialog(location)}
                        className="cursor-pointer"
                        data-testid={`button-edit-location-${location.id}`}
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Rename
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => openDeleteDialog(location)}
                        className="cursor-pointer text-red-400 focus:text-red-400"
                        data-testid={`button-delete-location-${location.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center text-zinc-500 text-sm mb-4">
                  <MapPin className="w-4 h-4 mr-1.5" />
                  {location.address || "No address set"}
                </div>
                <Link href={`/locations/${location.id}`}>
                  <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-zinc-800/50 cursor-pointer">
                    <span className="text-sm font-medium text-zinc-400">
                        {locationRooms.length} {locationRooms.length === 1 ? 'Room' : 'Rooms'}
                    </span>
                    <ArrowRight className="w-5 h-5 text-zinc-600 group-hover:text-white transition-colors" />
                  </div>
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Edit Location</DialogTitle>
            <DialogDescription>Change the name or details of this location</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-location-name">Location Name</Label>
              <Input
                id="edit-location-name"
                value={editFormData.name}
                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-location-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-location-address">Address (optional)</Label>
              <Input
                id="edit-location-address"
                value={editFormData.address}
                onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-location-address"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-location-notes">Notes (optional)</Label>
              <Textarea
                id="edit-location-notes"
                value={editFormData.notes}
                onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
                data-testid="input-edit-location-notes"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} data-testid="button-cancel-edit-location">
              Cancel
            </Button>
            <Button onClick={handleEditLocation} className="bg-blue-600 hover:bg-blue-700" data-testid="button-confirm-edit-location">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle>Delete Location</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedLocation?.name}"? This will also delete all rooms, containers, and items inside it.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} data-testid="button-cancel-delete-location">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteLocation} data-testid="button-confirm-delete-location">
              Delete Location
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}