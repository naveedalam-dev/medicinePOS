// @ts-nocheck
import { useState, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { ArrowLeftRight, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MedicineSearch } from "./MedicineSearch";
import { CartSidebar } from "./CartSidebar";
import { PaymentDialog } from "./PaymentDialog";
import { ReceiptTemplate } from "./ReceiptTemplate";
import { ReturnsDialog } from "./ReturnsDialog";
import { HeldCartsDialog } from "./HeldCartsDialog";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { useCartStore } from "@/stores/cart-store";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

export function PosLayout() {
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [isReturnsOpen, setIsReturnsOpen] = useState(false);
  const [isHeldCartsOpen, setIsHeldCartsOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { items, clearCart, holdCart } = useCartStore();
  const receiptRef = useRef<HTMLDivElement>(null);
  
  // Example of capturing last sale for receipt
  const [lastSale, setLastSale] = useState<any>(null);

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: "Receipt",
  });

  // Global Keyboard Shortcuts
  useKeyboardShortcut({ key: "F8" }, () => {
    if (items.length > 0) setIsPaymentOpen(true);
  });
  
  useKeyboardShortcut({ key: "F2" }, () => {
    if (items.length > 0) {
      const name = prompt("Enter a name for this held cart (e.g., Customer Name):");
      if (name) holdCart(name);
    }
  });

  const handleCompleteSale = async (paymentData: any) => {
    if (items.length === 0) return;
    setIsProcessing(true);
    try {
      // In a real implementation, we would get the branch_id and cashier_id from the auth store
      // We assume the RPC function `process_sale` expects the correct JSON structure
      const salePayload = {
        branch_id: "a0000000-0000-0000-0000-000000000001", // Hardcoded for this mockup
        cashier_id: (await supabase.auth.getSession()).data.session?.user.id,
        payment_method: paymentData.method,
        payment_status: "paid",
        items: items.map(i => ({
          medicine_id: i.medicine_id,
          quantity: i.quantity,
          unit_price: i.unit_price,
          line_discount: i.line_discount
        }))
      };

      const { data, error } = await supabase.rpc('process_sale', { sale_data: salePayload } as any);
      
      if (error) throw error;

      toast.success("Sale completed successfully!");
      setLastSale({ ...salePayload, id: data, items });
      clearCart();
      setIsPaymentOpen(false);
      
      // Auto-print receipt
      setTimeout(() => {
        handlePrint();
      }, 500);
      
    } catch (err: any) {
      toast.error(err.message || "Failed to process sale");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex h-full gap-6">
      {/* Main Search Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">Point of Sale</h1>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground flex gap-4">
              <span className="flex items-center gap-1"><kbd className="bg-muted px-1.5 py-0.5 rounded border text-xs">F1</kbd> Search</span>
              <span className="flex items-center gap-1"><kbd className="bg-muted px-1.5 py-0.5 rounded border text-xs">F2</kbd> Hold</span>
              <span className="flex items-center gap-1"><kbd className="bg-muted px-1.5 py-0.5 rounded border text-xs">F8</kbd> Payment</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsHeldCartsOpen(true)}>
                <Clock className="h-4 w-4" /> Held Carts
              </Button>
              <Button variant="outline" size="sm" className="gap-2" onClick={() => setIsReturnsOpen(true)}>
                <ArrowLeftRight className="h-4 w-4" /> Returns
              </Button>
            </div>
          </div>
        </div>
        
        <MedicineSearch />
      </div>

      {/* Cart Sidebar */}
      <div className="w-[400px] shrink-0 flex flex-col bg-card rounded-lg border shadow-sm h-full overflow-hidden">
        <CartSidebar onCheckout={() => setIsPaymentOpen(true)} />
      </div>

      {/* Dialogs */}
      <PaymentDialog 
        open={isPaymentOpen} 
        onOpenChange={setIsPaymentOpen}
        onComplete={handleCompleteSale}
        isProcessing={isProcessing}
      />
      <ReturnsDialog open={isReturnsOpen} onOpenChange={setIsReturnsOpen} />
      <HeldCartsDialog open={isHeldCartsOpen} onOpenChange={setIsHeldCartsOpen} />

      {/* Hidden Receipt for Printing */}
      <div className="hidden">
        <div ref={receiptRef}>
          {lastSale && <ReceiptTemplate sale={lastSale} />}
        </div>
      </div>
    </div>
  );
}
