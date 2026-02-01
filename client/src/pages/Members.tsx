import { useState } from "react";
import { Plus, Users, UserPlus, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useMembers, useCreateMember, useUpdateMember, useDeleteMember } from "@/lib/hooks";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Member } from "@shared/schema";

const AVATAR_COLORS = [
  { value: "bg-blue-500", label: "Blue" },
  { value: "bg-green-500", label: "Green" },
  { value: "bg-purple-500", label: "Purple" },
  { value: "bg-orange-500", label: "Orange" },
  { value: "bg-pink-500", label: "Pink" },
  { value: "bg-teal-500", label: "Teal" },
  { value: "bg-red-500", label: "Red" },
  { value: "bg-yellow-500", label: "Yellow" },
];

const RELATIONSHIPS = ["Self", "Spouse", "Child", "Parent", "Sibling", "Grandparent", "Other"];

export default function Members() {
  const { data: members = [] } = useMembers();
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();
  const { toast } = useToast();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    relationship: "Family",
    avatar_color: "bg-blue-500",
    birth_date: "",
  });

  const openAddDialog = () => {
    setEditingMember(null);
    setFormData({ name: "", relationship: "Family", avatar_color: "bg-blue-500", birth_date: "" });
    setIsDialogOpen(true);
  };

  const openEditDialog = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      relationship: member.relationship || "Family",
      avatar_color: member.avatar_color || "bg-blue-500",
      birth_date: member.birth_date || "",
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast({ title: "Name required", description: "Please enter a name for this member.", variant: "destructive" });
      return;
    }

    if (editingMember) {
      updateMember.mutate({ id: editingMember.id, data: formData }, {
        onSuccess: () => {
          toast({ title: "Member updated", description: `${formData.name} has been updated.` });
          setIsDialogOpen(false);
        }
      });
    } else {
      createMember.mutate(formData, {
        onSuccess: () => {
          toast({ title: "Member added", description: `${formData.name} has been added to your household.` });
          setIsDialogOpen(false);
        }
      });
    }
  };

  const handleDelete = (member: Member) => {
    if (confirm(`Are you sure you want to remove ${member.name}?`)) {
      deleteMember.mutate(member.id, {
        onSuccess: () => {
          toast({ title: "Member removed", description: `${member.name} has been removed.` });
        }
      });
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Household Members</h1>
          <p className="text-zinc-400">Manage people to tag items to specific owners.</p>
        </div>
        <Button onClick={openAddDialog} className="bg-blue-600 hover:bg-blue-700">
          <UserPlus className="w-4 h-4 mr-2" />
          Add Member
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {members.map((member) => (
            <Card key={member.id} className="bg-card border-zinc-800 hover:border-zinc-700 transition-colors group relative">
                <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
                    <div className={cn("w-20 h-20 rounded-full flex items-center justify-center text-2xl font-bold text-white shadow-xl", member.avatar_color)}>
                        {member.name.charAt(0)}
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{member.name}</h3>
                        <p className="text-zinc-500 text-sm">{member.relationship}</p>
                    </div>
                    {member.birth_date && (
                        <div className="text-xs text-zinc-600 bg-zinc-900 px-3 py-1 rounded-full">
                            Born {member.birth_date}
                        </div>
                    )}
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="sm" variant="outline" className="border-zinc-700 text-zinc-400 hover:text-white" onClick={() => openEditDialog(member)}>
                            <Edit className="w-3 h-3 mr-1" /> Edit
                        </Button>
                        <Button size="sm" variant="outline" className="border-red-900/50 text-red-400 hover:bg-red-900/20" onClick={() => handleDelete(member)}>
                            <Trash2 className="w-3 h-3" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        ))}
        
        <button 
            onClick={openAddDialog}
            className="border border-dashed border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center text-zinc-500 hover:bg-zinc-900/50 hover:text-white hover:border-zinc-700 transition-all min-h-[200px]"
        >
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center mb-4">
                <Plus className="w-8 h-8 opacity-50" />
            </div>
            <span className="font-medium">Add New Member</span>
        </button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="bg-zinc-900 border-zinc-800">
          <DialogHeader>
            <DialogTitle className="text-white">{editingMember ? "Edit Member" : "Add New Member"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-zinc-400">Name</Label>
              <Input 
                placeholder="Enter name" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Relationship</Label>
              <Select value={formData.relationship} onValueChange={(v) => setFormData({ ...formData, relationship: v })}>
                <SelectTrigger className="bg-zinc-800 border-zinc-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  {RELATIONSHIPS.map(r => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Avatar Color</Label>
              <div className="flex flex-wrap gap-2">
                {AVATAR_COLORS.map(color => (
                  <button
                    key={color.value}
                    onClick={() => setFormData({ ...formData, avatar_color: color.value })}
                    className={cn(
                      "w-10 h-10 rounded-full transition-all",
                      color.value,
                      formData.avatar_color === color.value ? "ring-2 ring-white ring-offset-2 ring-offset-zinc-900" : ""
                    )}
                  />
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-zinc-400">Birth Date (optional)</Label>
              <Input 
                type="date"
                value={formData.birth_date}
                onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                className="bg-zinc-800 border-zinc-700"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="border-zinc-700">Cancel</Button>
            <Button onClick={handleSubmit} className="bg-blue-600 hover:bg-blue-700" disabled={createMember.isPending || updateMember.isPending}>
              {editingMember ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
