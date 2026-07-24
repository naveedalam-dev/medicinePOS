import { useState } from "react";
import { CreditCard, Banknote, Smartphone, ReceiptText } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCartStore } from "@/stores/cart-store";
import { formatCurrency } from "@/lib/utils";

export function PaymentDialog({ 
  open, 
  onOpenChange, 
  onComplete, 
  isProcessing 
}: { 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
  onComplete: (data: any) => void;
  isProcessing: boolean;
}) {
  const [method, setMethod] = useState<'cash' | 'card' | 'upi'>('cash');
  const [amountTendered, setAmountTendered] = useState<string>('');
  const { items } = useCartStore();

  const subtotal = items.reduce((sum, item) => sum + (item.unit_price * item.quantity), 0);
  const totalDiscount = items.reduce((sum, item) => sum + item.line_discount, 0);
  const totalTax = items.reduce((sum, item) => {
    const itemSubtotal = item.unit_price * item.quantity;
    const itemTaxable = itemSubtotal - item.line_discount;
    return sum + (itemTaxable * (item.gst_rate / 100));
  }, 0);
  const grandTotal = subtotal - totalDiscount + totalTax;

  const tendered = parseFloat(amountTendered) || 0;
  const change = Math.max(0, tendered - grandTotal);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Select payment method and confirm the transaction.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-6 space-y-6">
          <div className="text-center p-4 bg-muted/50 rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Amount Due</div>
            <div className="text-4xl font-bold text-primary">{formatCurrency(grandTotal)}</div>
          </div>

          <div className="space-y-3">
            <Label>Payment Method</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button 
                variant={method === 'cash' ? 'default' : 'outline'} 
                className="h-16 flex flex-col gap-1"
                onClick={() => setMethod('cash')}
              >
                <Banknote className="h-5 w-5" />
                Cash
              </Button>
              <Button 
                variant={method === 'card' ? 'default' : 'outline'} 
                className="h-16 flex flex-col gap-1"
                onClick={() => setMethod('card')}
              >
                <CreditCard className="h-5 w-5" />
                Card
              </Button>
              <Button 
                variant={method === 'upi' ? 'default' : 'outline'} 
                className="h-16 flex flex-col gap-1"
                onClick={() => setMethod('upi')}
              >
                <Smartphone className="h-5 w-5" />
                UPI
              </Button>
            </div>
          </div>

          {method === 'cash' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="tendered">Amount Tendered</Label>
                <Input 
                  id="tendered" 
                  type="number" 
                  value={amountTendered}
                  onChange={(e) => setAmountTendered(e.target.value)}
                  placeholder="0.00" 
                  className="text-lg h-12"
                />
              </div>
              <div className="space-y-2">
                <Label>Change Due</Label>
                <div className="text-2xl font-semibold text-emerald-500 pt-2">
                  {formatCurrency(change)}
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button 
            onClick={() => onComplete({ method, tendered })} 
            disabled={isProcessing || (method === 'cash' && tendered < grandTotal)}
            className="w-32 gap-2"
          >
            {isProcessing ? 'Processing...' : (
              <>
                <ReceiptText className="h-4 w-4" />
                Pay
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
