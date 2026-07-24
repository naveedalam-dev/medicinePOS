// @ts-nocheck
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

// Form schema based on the database constraints
const medicineSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  generic_name: z.string().optional(),
  manufacturer: z.string().optional(),
  category: z.string().optional(),
  composition: z.string().optional(),
  hsn_code: z.string().optional(),
  gst_rate: z.coerce.number().min(0).max(100),
  requires_prescription: z.boolean().default(false),
  schedule_class: z.string().optional(),
  units_per_pack: z.coerce.number().min(1)
});

type MedicineFormValues = z.infer<typeof medicineSchema>;

export function MedicineForm({ 
  open, 
  onOpenChange, 
  medicine,
  onSuccess 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  medicine: any | null;
  onSuccess: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<MedicineFormValues>({
    resolver: zodResolver(medicineSchema),
    defaultValues: {
      gst_rate: 12,
      units_per_pack: 10,
      requires_prescription: false
    }
  });

  const requires_prescription = watch('requires_prescription');
  const gst_rate = watch('gst_rate');

  useEffect(() => {
    if (medicine) {
      reset(medicine);
    } else {
      reset({ gst_rate: 12, units_per_pack: 10, requires_prescription: false });
    }
  }, [medicine, reset]);

  const onSubmit = async (data: MedicineFormValues) => {
    setIsSubmitting(true);
    try {
      if (medicine?.id) {
        // Update
        const { error } = await supabase
          .from("medicines")
          .update(data as any)
          .eq("id", medicine.id);
        if (error) throw error;
        toast.success("Medicine updated");
      } else {
        // Insert
        const { error } = await supabase
          .from("medicines")
          .insert([data as any]);
        if (error) throw error;
        toast.success("Medicine created");
      }
      onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{medicine ? 'Edit Medicine' : 'Add New Medicine'}</DialogTitle>
          <DialogDescription>
            Enter details for the master catalog. This does not add stock.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-2">
              <Label>Medicine Name *</Label>
              <Input {...register("name")} placeholder="e.g. Paracetamol 500mg" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Generic Name</Label>
              <Input {...register("generic_name")} />
            </div>

            <div className="space-y-2">
              <Label>Manufacturer</Label>
              <Input {...register("manufacturer")} />
            </div>

            <div className="space-y-2 col-span-2">
              <Label>Composition</Label>
              <Input {...register("composition")} />
            </div>

            <div className="space-y-2">
              <Label>HSN Code</Label>
              <Input {...register("hsn_code")} />
            </div>

            <div className="space-y-2">
              <Label>Units per Pack *</Label>
              <Input type="number" {...register("units_per_pack")} />
              <p className="text-[10px] text-muted-foreground">E.g., 10 for a 10-strip</p>
            </div>

            <div className="space-y-2">
              <Label>GST Rate (%) *</Label>
              <Select value={gst_rate.toString()} onValueChange={(val) => setValue('gst_rate', parseInt(val))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select GST slab" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0%</SelectItem>
                  <SelectItem value="5">5%</SelectItem>
                  <SelectItem value="12">12%</SelectItem>
                  <SelectItem value="18">18%</SelectItem>
                  <SelectItem value="28">28%</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Schedule Class</Label>
              <Input {...register("schedule_class")} placeholder="e.g. H, H1" />
            </div>

            <div className="space-y-2 col-span-2 flex items-center justify-between p-4 border rounded-lg bg-muted/20">
              <div className="space-y-0.5">
                <Label>Prescription Required (Rx)</Label>
                <p className="text-xs text-muted-foreground">Does this drug require a valid prescription?</p>
              </div>
              <Switch 
                checked={requires_prescription} 
                onCheckedChange={(val) => setValue('requires_prescription', val)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Medicine'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
