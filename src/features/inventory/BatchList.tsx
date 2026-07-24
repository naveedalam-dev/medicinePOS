import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { differenceInDays, parseISO } from "date-fns";
import { useAuthStore } from "@/stores/auth-store";

export function BatchList() {
  const [batches, setBatches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { branch } = useAuthStore();

  useEffect(() => {
    const fetchBatches = async () => {
      if (!branch) return;
      setIsLoading(true);
      
      // Realistically we'd query `v_inventory_status` or join `medicines`
      // For this mockup, we'll query batches and join medicine name
      const { data, error } = await supabase
        .from('batches')
        .select(`
          *,
          medicines(name, units_per_pack)
        `)
        .eq('branch_id', branch.id)
        .order('expiry_date', { ascending: true })
        .limit(100);

      if (!error && data) {
        setBatches(data);
      }
      setIsLoading(false);
    };

    fetchBatches();
  }, [branch]);

  const getExpiryStatus = (expiryDateStr: string) => {
    const days = differenceInDays(parseISO(expiryDateStr), new Date());
    if (days < 0) return { label: 'Expired', variant: 'destructive' as const };
    if (days < 90) return { label: 'Expiring Soon', variant: 'secondary' as const, className: 'bg-orange-500/20 text-orange-700 dark:text-orange-400' };
    return { label: 'Good', variant: 'outline' as const };
  };

  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between">
        <h3 className="font-semibold text-lg">Batch Stock Monitor</h3>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>Medicine</TableHead>
              <TableHead>Batch Number</TableHead>
              <TableHead className="text-right">Stock (Loose)</TableHead>
              <TableHead className="text-right">MRP (Pack)</TableHead>
              <TableHead>Expiry Date</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 ml-auto" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                </TableRow>
              ))
            ) : batches.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-32 text-muted-foreground">
                  No batch inventory found.
                </TableCell>
              </TableRow>
            ) : (
              batches.map((batch) => {
                const status = getExpiryStatus(batch.expiry_date);
                return (
                  <TableRow key={batch.id}>
                    <TableCell className="font-medium">{batch.medicines?.name}</TableCell>
                    <TableCell className="font-mono text-xs">{batch.batch_number}</TableCell>
                    <TableCell className="text-right">
                      {batch.stock_quantity}
                      <span className="text-xs text-muted-foreground ml-1">
                        ({Math.floor(batch.stock_quantity / batch.medicines?.units_per_pack)} pk)
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{formatCurrency(batch.mrp)}</TableCell>
                    <TableCell>{formatDate(batch.expiry_date)}</TableCell>
                    <TableCell>
                      <Badge variant={status.variant} className={status.className as any}>
                        {status.label}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
