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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const customerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email("Invalid email").optional().or(z.literal('')),
  credit_limit: z.coerce.number().min(0).default(0),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export function CustomerForm({ 
  open, 
  onOpenChange, 
  customer,
  onSuccess 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  customer: any | null;
  onSuccess: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      credit_limit: 0
    }
  });

  useEffect(() => {
    if (customer) {
      reset(customer);
    } else {
      reset({ credit_limit: 0, name: "", phone: "", email: "" });
    }
  }, [customer, reset]);

  const onSubmit = async (data: CustomerFormValues) => {
    setIsSubmitting(true);
    try {
      if (customer?.id) {
        const { error } = await supabase
          .from("customers")
          .update(data)
          .eq("id", customer.id);
        if (error) throw error;
        toast.success("Customer updated");
      } else {
        const { error } = await supabase
          .from("customers")
          .insert([data as any]);
        if (error) throw error;
        toast.success("Customer created");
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
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{customer ? 'Edit Customer' : 'Add New Customer'}</DialogTitle>
          <DialogDescription>
            Enter customer details for loyalty tracking and credit accounts.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input {...register("name")} placeholder="e.g. John Doe" />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Phone Number *</Label>
            <Input {...register("phone")} placeholder="e.g. 9876543210" />
            {errors.phone && <p className="text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input {...register("email")} placeholder="Optional" />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Credit Limit (₹)</Label>
            <Input type="number" {...register("credit_limit")} placeholder="0.00" />
            {errors.credit_limit && <p className="text-xs text-destructive">{errors.credit_limit.message}</p>}
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Customer'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
