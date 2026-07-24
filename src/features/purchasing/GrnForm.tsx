// @ts-nocheck
import { useState, useEffect } from "react";
import { Search, Save, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/utils";

export function GrnForm() {
  const { branch } = useAuthStore();
  const [poId, setPoId] = useState("");
  const [po, setPo] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Received items tracking
  const [receivedItems, setReceivedItems] = useState<Record<string, {
    batch_number: string;
    expiry_date: string;
    received_qty: number;
    mrp: number;
  }>>({});

  const searchPO = async () => {
    if (!poId || !branch) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('purchase_orders')
        .select(`
          *,
          suppliers(name),
          po_items(
            id,
            medicine_id,
            quantity,
            unit_price,
            medicines(name, units_per_pack)
          )
        `)
        .eq('id', poId)
        .eq('branch_id', branch.id)
        .single();

      if (error) throw error;
      setPo(data);
      
      // Initialize state for the items
      const initial: Record<string, any> = {};
      data.po_items.forEach((item: any) => {
        initial[item.id] = {
          batch_number: "",
          expiry_date: "",
          received_qty: item.quantity,
          mrp: 0
        };
      });
      setReceivedItems(initial);
      
    } catch (err) {
      toast.error("Purchase Order not found or not in your branch");
      setPo(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateItem = (itemId: string, field: string, value: any) => {
    setReceivedItems(prev => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value
      }
    }));
  };

  const handleReceiveGRN = async () => {
    if (!po) return;
    
    // Validate
    for (const [id, item] of Object.entries(receivedItems)) {
      if (item.received_qty > 0) {
        if (!item.batch_number || !item.expiry_date || item.mrp <= 0) {
          toast.error("Please fill Batch Number, Expiry Date, and MRP for all received items.");
          return;
        }
      }
    }

    setIsSubmitting(true);
    try {
      // Create GRN record (simplified for mockup, just inserting into batches directly)
      const batchesToInsert = po.po_items
        .filter((item: any) => receivedItems[item.id].received_qty > 0)
        .map((item: any) => {
          const rec = receivedItems[item.id];
          return {
            branch_id: branch!.id,
            medicine_id: item.medicine_id,
            batch_number: rec.batch_number.toUpperCase(),
            expiry_date: rec.expiry_date,
            stock_quantity: rec.received_qty * (item.medicines?.units_per_pack || 1), // Assuming PO qty is in packs
            mrp: rec.mrp,
            purchase_price: item.unit_price
          };
        });

      if (batchesToInsert.length === 0) {
        toast.error("No items marked as received.");
        return;
      }

      const { error: batchError } = await supabase.from('batches').insert(batchesToInsert);
      if (batchError) throw batchError;

      // Update PO Status
      await supabase
        .from('purchase_orders')
        .update({ status: 'completed' })
        .eq('id', po.id);

      toast.success("Goods Received Successfully! Inventory updated.");
      setPo(null);
      setPoId("");
    } catch (err: any) {
      toast.error(err.message || "Failed to process GRN");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden h-full flex flex-col">
      <div className="p-4 border-b bg-muted/20">
        <div className="flex gap-4 max-w-xl">
          <div className="flex-1 space-y-1">
            <Label>Find Purchase Order</Label>
            <div className="flex gap-2">
              <Input 
                placeholder="Enter PO Number (UUID)" 
                value={poId}
                onChange={(e) => setPoId(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && searchPO()}
              />
              <Button onClick={searchPO} disabled={isLoading}>
                <Search className="h-4 w-4 mr-2" /> Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4">
        {!po ? (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-60">
            <PackagePlus className="h-16 w-16 mb-4" />
            <p>Search for a Purchase Order to begin receiving goods.</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-4 p-4 border rounded-lg bg-accent/20">
              <div>
                <p className="text-sm text-muted-foreground">PO Number</p>
                <p className="font-mono text-sm">{po.id}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Supplier</p>
                <p className="font-semibold">{po.suppliers?.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Amount</p>
                <p className="font-semibold">{formatCurrency(po.total_amount)}</p>
              </div>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Medicine</TableHead>
                    <TableHead>Ordered (Packs)</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead>Batch No</TableHead>
                    <TableHead>Expiry</TableHead>
                    <TableHead>MRP (Pack)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {po.po_items.map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.medicines?.name}
                        <div className="text-xs text-muted-foreground">
                          {item.medicines?.units_per_pack} units/pack
                        </div>
                      </TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          className="w-20 h-8" 
                          min={0}
                          value={receivedItems[item.id]?.received_qty ?? 0}
                          onChange={(e) => handleUpdateItem(item.id, 'received_qty', parseInt(e.target.value) || 0)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          placeholder="e.g. B123" 
                          className="w-28 h-8 font-mono uppercase"
                          value={receivedItems[item.id]?.batch_number ?? ""}
                          onChange={(e) => handleUpdateItem(item.id, 'batch_number', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="date" 
                          className="w-36 h-8"
                          value={receivedItems[item.id]?.expiry_date ?? ""}
                          onChange={(e) => handleUpdateItem(item.id, 'expiry_date', e.target.value)}
                        />
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          placeholder="₹0.00" 
                          className="w-24 h-8"
                          value={receivedItems[item.id]?.mrp || ''}
                          onChange={(e) => handleUpdateItem(item.id, 'mrp', parseFloat(e.target.value) || 0)}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            
            <div className="flex justify-end pt-4 border-t">
              <Button size="lg" className="gap-2" onClick={handleReceiveGRN} disabled={isSubmitting}>
                <Save className="h-5 w-5" />
                {isSubmitting ? 'Receiving...' : 'Receive to Inventory'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
