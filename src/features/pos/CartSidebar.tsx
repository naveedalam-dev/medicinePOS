import { Trash2, Plus, Minus, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/stores/cart-store";
import { formatCurrency } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function CartSidebar({ onCheckout }: { onCheckout: () => void }) {
  const { items, removeItem, updateQuantity, updateDiscount, clearCart } = useCartStore();

  const subtotal = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
  const totalDiscount = items.reduce((sum, item) => sum + item.line_discount, 0);
  const taxableAmount = subtotal - totalDiscount;
  
  // Simplified tax calculation for UI display. Real calc is in Postgres.
  const totalTax = items.reduce((sum, item) => {
    const itemSubtotal = item.unit_price * item.quantity;
    const itemTaxable = itemSubtotal - item.line_discount;
    return sum + (itemTaxable * (item.gst_rate / 100));
  }, 0);

  const grandTotal = taxableAmount + totalTax;
  const hasRx = items.some(i => i.requires_prescription);

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
        <h2 className="font-semibold flex items-center gap-2">
          Current Cart
          <Badge variant="secondary" className="rounded-full">{items.length}</Badge>
        </h2>
        <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive h-8 px-2 text-xs">
          Clear
        </Button>
      </div>

      <ScrollArea className="flex-1 p-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground py-12">
            <ShoppingCartIcon className="h-12 w-12 mb-4 opacity-20" />
            <p>Cart is empty</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.medicine_id} className="flex flex-col gap-2 p-3 border rounded-md relative group">
                <div className="flex justify-between items-start pr-6">
                  <div className="font-medium text-sm leading-tight">{item.name}</div>
                  <div className="font-semibold text-sm whitespace-nowrap">
                    {formatCurrency(item.unit_price * item.quantity)}
                  </div>
                </div>
                
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1 border rounded-md">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-none" 
                      onClick={() => updateQuantity(item.medicine_id, -1)}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 rounded-none"
                      onClick={() => updateQuantity(item.medicine_id, 1)}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Disc:</span>
                    <Input 
                      type="number" 
                      className="h-7 w-16 text-xs px-2" 
                      value={item.line_discount || ''}
                      onChange={(e) => updateDiscount(item.medicine_id, parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-6 w-6 absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                  onClick={() => removeItem(item.medicine_id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 bg-muted/20 border-t space-y-3">
        {hasRx && (
          <div className="flex items-start gap-2 p-2 bg-destructive/10 text-destructive rounded-md text-xs mb-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>Contains prescription drugs. Verify Rx before checkout.</p>
          </div>
        )}

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Discount</span>
            <span>-{formatCurrency(totalDiscount)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>GST Amount</span>
            <span>+{formatCurrency(totalTax)}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span className="text-primary">{formatCurrency(grandTotal)}</span>
          </div>
        </div>

        <Button 
          className="w-full h-12 text-base font-semibold" 
          onClick={onCheckout}
          disabled={items.length === 0}
        >
          Checkout (F8)
        </Button>
      </div>
    </div>
  );
}

function ShoppingCartIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </svg>
  );
}
