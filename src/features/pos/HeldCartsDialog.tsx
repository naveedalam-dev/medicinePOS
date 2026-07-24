import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/offline-db";
import { useCartStore } from "@/stores/cart-store";
import { Clock, Play, Trash2 } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

export function HeldCartsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [heldCarts, setHeldCarts] = useState<any[]>([]);
  const { resumeCart } = useCartStore();

  const loadCarts = async () => {
    try {
      const carts = await db.heldCarts.toArray();
      setHeldCarts(carts.sort((a, b) => b.saved_at - a.saved_at));
    } catch (e) {
      console.error("Failed to load held carts", e);
    }
  };

  useEffect(() => {
    if (open) {
      loadCarts();
    }
  }, [open]);

  const handleResume = async (id: number) => {
    try {
      await resumeCart(id);
      toast.success("Cart resumed");
      onOpenChange(false);
    } catch (e) {
      toast.error("Failed to resume cart");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await db.heldCarts.delete(id);
      setHeldCarts(heldCarts.filter(c => c.id !== id));
      toast.success("Held cart discarded");
    } catch (e) {
      toast.error("Failed to delete cart");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Held Carts (Offline Queue)</DialogTitle>
          <DialogDescription>
            Resume or discard carts that were put on hold locally.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-3 pt-4 max-h-[60vh] overflow-y-auto pr-2">
          {heldCarts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground flex flex-col items-center">
              <Clock className="h-10 w-10 mb-2 opacity-50" />
              <p>No carts currently on hold.</p>
            </div>
          ) : (
            heldCarts.map((cart) => (
              <div key={cart.id} className="flex flex-col p-3 border rounded-lg hover:bg-muted/30 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{cart.name}</h4>
                  <span className="text-xs text-muted-foreground">
                    {new Date(cart.saved_at).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="text-muted-foreground">
                    {cart.items.length} items • Total: {formatCurrency(cart.items.reduce((acc: number, i: any) => acc + (i.unit_price * i.quantity), 0))}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(cart.id as number)} className="h-8 w-8 text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleResume(cart.id as number)} className="h-8 gap-1">
                      <Play className="h-3 w-3" /> Resume
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
