import { useState } from "react";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ReturnsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [invoiceQuery, setInvoiceQuery] = useState("");
  const [sale, setSale] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [returnQtys, setReturnQtys] = useState<Record<string, number>>({});
  const [returnReasons, setReturnReasons] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const searchInvoice = async () => {
    if (!invoiceQuery) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('sales')
        .select(`
          *,
          sale_items (
            id,
            medicine_id,
            batch_id,
            quantity,
            unit_price,
            medicines (name)
          )
        `)
        .eq('invoice_number', invoiceQuery)
        .single();

      if (error) throw error;
      setSale(data);
      setReturnQtys({});
      setReturnReasons({});
    } catch (err) {
      toast.error("Invoice not found");
      setSale(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProcessReturn = async () => {
    const itemsToReturn = Object.entries(returnQtys)
      .filter(([_, qty]) => qty > 0)
      .map(([itemId, qty]) => ({
        sale_item_id: itemId,
        quantity: qty,
        reason: returnReasons[itemId] || 'customer_return'
      }));

    if (itemsToReturn.length === 0) {
      toast.error("Select items to return");
      return;
    }

    setIsProcessing(true);
    try {
      // In a real app, you would pass these to the `process_return` RPC
      const payload = {
        p_sale_id: sale.id,
        p_items: itemsToReturn,
        p_cashier_id: (await supabase.auth.getSession()).data.session?.user.id
      };

      const { error } = await supabase.rpc('process_return', payload as any);
      
      if (error) throw error;

      toast.success("Return processed successfully");
      onOpenChange(false);
      setSale(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to process return");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Process Return / Refund</DialogTitle>
          <DialogDescription>
            Search by invoice number to return items to stock or discard them.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="flex gap-2">
            <Input 
              placeholder="Enter Invoice Number (e.g. INV-XXXX)" 
              value={invoiceQuery}
              onChange={(e) => setInvoiceQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && searchInvoice()}
            />
            <Button onClick={searchInvoice} disabled={isLoading}>
              <Search className="h-4 w-4 mr-2" /> Search
            </Button>
          </div>

          {isLoading && <Skeleton className="h-48 w-full" />}

          {sale && !isLoading && (
            <div className="space-y-4">
              <div className="p-3 bg-muted/50 rounded-md flex justify-between text-sm">
                <div>
                  <span className="text-muted-foreground block text-xs">Date</span>
                  {new Date(sale.sale_date).toLocaleString()}
                </div>
                <div className="text-right">
                  <span className="text-muted-foreground block text-xs">Total</span>
                  ₹{sale.total_amount}
                </div>
              </div>

              <div className="border rounded-md divide-y">
                {sale.sale_items.map((item: any) => (
                  <div key={item.id} className="p-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{item.medicines?.name}</div>
                      <div className="text-xs text-muted-foreground">Purchased: {item.quantity} | ₹{item.unit_price}/ea</div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Select 
                        value={returnReasons[item.id] || "customer_return"}
                        onValueChange={(val) => setReturnReasons({...returnReasons, [item.id]: val})}
                      >
                        <SelectTrigger className="w-[140px] h-8 text-xs">
                          <SelectValue placeholder="Reason" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="customer_return">Customer Return</SelectItem>
                          <SelectItem value="damaged">Damaged</SelectItem>
                          <SelectItem value="expired">Expired</SelectItem>
                          <SelectItem value="recall">Recall</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Input 
                        type="number" 
                        min="0" 
                        max={item.quantity} 
                        className="w-16 h-8 text-sm"
                        placeholder="Qty"
                        value={returnQtys[item.id] || ''}
                        onChange={(e) => {
                          const val = Math.min(item.quantity, Math.max(0, parseInt(e.target.value) || 0));
                          setReturnQtys({...returnQtys, [item.id]: val});
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-4">
                <Button 
                  onClick={handleProcessReturn} 
                  disabled={isProcessing || Object.values(returnQtys).every(q => !q)}
                >
                  {isProcessing ? 'Processing...' : 'Confirm Return'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
