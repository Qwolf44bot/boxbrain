import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Tag, RefreshCw, Users, Calendar, Leaf } from "lucide-react";
import { useInventoryStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import { useSyncLocation, useSyncRoom, useSyncContainer } from "@/lib/hooks";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const formSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().optional(),
  personalNotes: z.string().optional(),
  category: z.string(),
  subcategory: z.string().optional(),
  brand: z.string().optional(),
  color: z.string().optional(),
  memberIds: z.array(z.string()).optional(),
  ageRange: z.string().optional(),
  seasonalTags: z.string().optional(),
  tags: z.string().optional(),
  containerId: z.string(),
  quantity: z.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ResultFormProps {
  image: string;
  onRetake: () => void;
  mockAiData?: any; 
}

export function ResultForm({ image, onRetake, mockAiData }: ResultFormProps) {
  const [isProcessing, setIsProcessing] = useState(true);
  const [aiData, setAiData] = useState<any>(null);
  const { locations, rooms, containers, members } = useInventoryStore();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const syncLocation = useSyncLocation();
  const syncRoom = useSyncRoom();
  const syncContainer = useSyncContainer();
  const hasSynced = useRef(false);

  // Call real AI API to analyze the image
  useEffect(() => {
    const analyzeImage = async () => {
      try {
        const result = await api.ai.analyzeImage(image);
        setAiData(result);
      } catch (error) {
        console.error("AI analysis failed:", error);
        // Fallback to mock data
        setAiData(mockAiData);
      } finally {
        setIsProcessing(false);
      }
    };
    
    analyzeImage();
  }, [image, mockAiData]);

  const createItemMutation = useMutation({
    mutationFn: api.items.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      personalNotes: "",
      category: "Other",
      subcategory: "",
      brand: "",
      color: "",
      memberIds: [],
      ageRange: "all-ages",
      seasonalTags: "",
      tags: "",
      containerId: containers[0]?.id || "",
      quantity: 1,
    },
  });

  // Update form when AI data is loaded
  useEffect(() => {
    if (aiData) {
      form.setValue("name", aiData.name || "");
      form.setValue("description", aiData.description || "");
      form.setValue("category", aiData.category || "Other");
      form.setValue("subcategory", aiData.subcategory || "");
      form.setValue("brand", aiData.brand || "");
      form.setValue("color", aiData.color || "");
      form.setValue("tags", aiData.tags?.join(", ") || "");
      if (containers[0]?.id) {
        form.setValue("containerId", containers[0].id);
      }
    }
  }, [aiData, containers, form]);

  const onSubmit = async (values: FormValues) => {
    const tagsArray = values.tags ? values.tags.split(",").map(t => t.trim()).filter(Boolean) : [];
    const seasonalArray = values.seasonalTags ? values.seasonalTags.split(",").map(t => t.trim()).filter(Boolean) : [];
    
    try {
      // Sync the entire hierarchy before creating the item
      const selectedContainer = containers.find(c => c.id === values.containerId);
      if (!selectedContainer) {
        throw new Error("Please select a container");
      }
      
      const containerRoom = rooms.find(r => r.id === selectedContainer.room_id);
      if (!containerRoom) {
        throw new Error("Container's room not found");
      }
      
      const roomLocation = locations.find(l => l.id === containerRoom.location_id);
      if (!roomLocation) {
        throw new Error("Room's location not found");
      }
      
      // Sync hierarchy in order: location → room → container
      await syncLocation.mutateAsync({
        id: roomLocation.id,
        name: roomLocation.name,
        address: roomLocation.address,
        notes: roomLocation.notes
      });
      
      await syncRoom.mutateAsync({
        id: containerRoom.id,
        location_id: containerRoom.location_id,
        name: containerRoom.name,
        description: containerRoom.description,
        sort_order: containerRoom.sort_order
      });
      
      await syncContainer.mutateAsync({
        id: selectedContainer.id,
        room_id: selectedContainer.room_id,
        name: selectedContainer.name,
        container_type: selectedContainer.container_type,
        label_text: selectedContainer.label_text,
        notes: selectedContainer.notes
      });

      await createItemMutation.mutateAsync({
        container_id: values.containerId,
        name: values.name,
        description: values.description || null,
        personal_notes: values.personalNotes || null,
        category: values.category,
        subcategory: values.subcategory || null,
        brand: values.brand || null,
        color: values.color || null,
        member_ids: values.memberIds || [],
        age_range: values.ageRange as any || null,
        seasonal_tags: seasonalArray,
        attributes: aiData?.attributes || {},
        ai_tags: tagsArray,
        image_url: image,
        thumbnail_url: null,
        quantity: values.quantity || 1,
        ai_confidence: Math.round((aiData?.confidence || 0.95) * 100),
        current_stock: null,
        reorder_threshold: null,
        is_consumable: false,
      });

      toast({
        title: "Item Saved",
        description: `${values.name} has been added to your inventory.`,
      });

      setLocation("/dashboard");
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save item",
        variant: "destructive",
      });
    }
  };

  const toggleMember = (memberId: string) => {
    const current = form.getValues("memberIds") || [];
    const updated = current.includes(memberId)
        ? current.filter(id => id !== memberId)
        : [...current, memberId];
    form.setValue("memberIds", updated);
  };

  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-6 animate-in fade-in duration-500 bg-background">
        <div className="relative">
          <div className="w-32 h-32 rounded-xl overflow-hidden shadow-xl border-2 border-blue-500/20">
            <img src={image} alt="Processing" className="w-full h-full object-cover opacity-80" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-full h-0.5 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
          </div>
        </div>
        
        <div className="space-y-2">
            <h3 className="text-xl font-semibold text-white flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
                Analyzing Item...
            </h3>
            <p className="text-zinc-400 text-sm">Identifying object type, materials, and tags.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background animate-in slide-in-from-bottom-10 duration-500">
        <div className="flex-none p-4 border-b border-zinc-800 flex items-center gap-4 bg-zinc-900/30">
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-zinc-800 shrink-0 relative group">
                <img src={image} alt="Captured" className="w-full h-full object-cover" />
                <button 
                    onClick={onRetake}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <RefreshCw className="w-5 h-5 text-white" />
                </button>
            </div>
            <div>
                <div className="flex items-center gap-2 text-blue-400 font-medium text-sm mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Identified
                </div>
                <h2 className="font-semibold text-white text-lg leading-tight">{aiData?.name || "New Item"}</h2>
                <Badge variant="secondary" className="mt-1 text-xs font-normal bg-zinc-800 text-zinc-300 border-0">
                    {Math.round((aiData?.confidence || 0.85) * 100)}% Confidence
                </Badge>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-24">
            <Form {...form} key={aiData?.name || "form"}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400">Item Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Winter Gloves" {...field} className="bg-zinc-900/50 border-zinc-800 focus:border-blue-600" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                     {/* Member Tagging */}
                     <FormField
                        control={form.control}
                        name="memberIds"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400 flex items-center gap-2">
                                    <Users className="w-4 h-4" />
                                    Tag Members
                                </FormLabel>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {members.map(member => {
                                        const isSelected = (field.value || []).includes(member.id);
                                        return (
                                            <div 
                                                key={member.id}
                                                onClick={() => toggleMember(member.id)}
                                                className={cn(
                                                    "flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-all border",
                                                    isSelected 
                                                        ? "bg-blue-600/20 border-blue-500 text-blue-400" 
                                                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                                                )}
                                            >
                                                <div className={cn("w-4 h-4 rounded-full", member.avatar_color)}></div>
                                                <span className="text-sm font-medium">{member.name}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-400">Category</FormLabel>
                                    <Select key={field.value} onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="bg-zinc-900/50 border-zinc-800">
                                                <SelectValue placeholder="Category" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-zinc-900 border-zinc-800">
                                            <SelectItem value="Clothing">Clothing</SelectItem>
                                            <SelectItem value="Electronics">Electronics</SelectItem>
                                            <SelectItem value="Tools">Tools</SelectItem>
                                            <SelectItem value="Kitchen">Kitchen</SelectItem>
                                            <SelectItem value="Sports">Sports</SelectItem>
                                            <SelectItem value="Toys">Toys</SelectItem>
                                            <SelectItem value="Books">Books</SelectItem>
                                            <SelectItem value="Furniture">Furniture</SelectItem>
                                            <SelectItem value="Decor">Decor</SelectItem>
                                            <SelectItem value="Office">Office</SelectItem>
                                            <SelectItem value="Outdoors">Outdoors</SelectItem>
                                            <SelectItem value="Automotive">Automotive</SelectItem>
                                            <SelectItem value="Health">Health</SelectItem>
                                            <SelectItem value="Seasonal">Seasonal</SelectItem>
                                            <SelectItem value="Household">Household</SelectItem>
                                            <SelectItem value="Other">Other</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="ageRange"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-400">Age Range</FormLabel>
                                    <Select key={field.value} onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="bg-zinc-900/50 border-zinc-800">
                                                <SelectValue placeholder="Age Range" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent className="bg-zinc-900 border-zinc-800">
                                            <SelectItem value="all-ages">All Ages</SelectItem>
                                            <SelectItem value="baby">Baby (0-12mo)</SelectItem>
                                            <SelectItem value="toddler">Toddler (1-3yr)</SelectItem>
                                            <SelectItem value="child">Child (4-12yr)</SelectItem>
                                            <SelectItem value="teen">Teen (13-17yr)</SelectItem>
                                            <SelectItem value="adult">Adult (18+)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="brand"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-400">Brand</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Nike, Apple, etc." {...field} className="bg-zinc-900/50 border-zinc-800 focus:border-blue-600" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="color"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel className="text-zinc-400">Color</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Black, Red, etc." {...field} className="bg-zinc-900/50 border-zinc-800 focus:border-blue-600" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        control={form.control}
                        name="containerId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400">Location / Container</FormLabel>
                                <Select key={field.value} onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger className="bg-zinc-900/50 border-zinc-800">
                                            <SelectValue placeholder="Where is this going?" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="bg-zinc-900 border-zinc-800">
                                        {containers.map((c) => (
                                            <SelectItem key={c.id} value={c.id}>
                                                {c.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                     <FormField
                        control={form.control}
                        name="seasonalTags"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Seasonal Tags
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="christmas, summer, halloween" {...field} className="bg-zinc-900/50 border-zinc-800 focus:border-blue-600" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="tags"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400 flex items-center gap-2">
                                    <Tag className="w-4 h-4" />
                                    Search Tags
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="blue, winter, warm" {...field} className="bg-zinc-900/50 border-zinc-800 focus:border-blue-600" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400">Description</FormLabel>
                                <FormControl>
                                    <Textarea 
                                        placeholder="Add details about condition, contents, etc." 
                                        className="resize-none bg-zinc-900/50 border-zinc-800 focus:border-blue-600 min-h-[100px]" 
                                        {...field} 
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="personalNotes"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-zinc-400">Personal Notes</FormLabel>
                                <FormControl>
                                    <Textarea 
                                        placeholder="e.g., 'Grandma gave this to us', 'Jake borrowed this'" 
                                        className="resize-none bg-zinc-900/50 border-zinc-800 focus:border-blue-600" 
                                        {...field} 
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    
                    <div className="pt-4 flex gap-3 sticky bottom-0 bg-background py-4 border-t border-zinc-800 z-10">
                         <Button type="button" variant="outline" className="flex-1 border-zinc-700 text-white hover:bg-zinc-800" onClick={onRetake}>
                            Cancel
                        </Button>
                        <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                            <Check className="w-4 h-4 mr-2" />
                            Save Item
                        </Button>
                    </div>
                </form>
            </Form>
        </div>
    </div>
  );
}