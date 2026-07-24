import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { GrnForm } from "./GrnForm";

// Supplier List Component
function SupplierList() {
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.from('suppliers').select('*').order('name').then(({ data }) => {
      setSuppliers(data || []);
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="bg-card border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-lg">Supplier Directory</h3>
      </div>
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Contact Person</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>GSTIN</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                </TableRow>
              ))
            ) : suppliers.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell>{s.contact_person || '-'}</TableCell>
                <TableCell>{s.phone || '-'}</TableCell>
                <TableCell>{s.email || '-'}</TableCell>
                <TableCell>{s.gstin || '-'}</TableCell>
                <TableCell>
                  <Badge variant={s.is_active ? 'default' : 'secondary'}>
                    {s.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && suppliers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-32 text-muted-foreground">
                  No suppliers found. Add one to begin purchasing.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// Purchase Orders Component
function POList() {
  const { branch } = useAuthStore();
  const [pos, setPos] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!branch) return;
    supabase
      .from('purchase_orders')
      .select('*, suppliers(name)')
      .eq('branch_id', branch.id)
      .order('order_date', { ascending: false })
      .then(({ data }) => {
        setPos(data || []);
        setIsLoading(false);
      });
  }, [branch]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'secondary';
      case 'sent': return 'default';
      case 'partially_received': return 'outline';
      case 'completed': return 'default'; // Or a custom green
      case 'cancelled': return 'destructive';
      default: return 'default';
    }
  };

  return (
    <div className="bg-card border rounded-lg overflow-hidden flex flex-col h-full">
      <div className="p-4 border-b">
        <h3 className="font-semibold text-lg">Purchase Orders</h3>
      </div>
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>PO Number</TableHead>
              <TableHead>Supplier</TableHead>
              <TableHead>Order Date</TableHead>
              <TableHead>Expected Delivery</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="h-24 text-center"><Skeleton className="h-4 w-40 mx-auto" /></TableCell></TableRow>
            ) : pos.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center h-32 text-muted-foreground">No purchase orders found.</TableCell></TableRow>
            ) : pos.map(po => (
              <TableRow key={po.id}>
                <TableCell className="font-medium font-mono">{po.id.substring(0, 8)}</TableCell>
                <TableCell>{po.suppliers?.name}</TableCell>
                <TableCell>{formatDate(po.order_date)}</TableCell>
                <TableCell>{formatDate(po.expected_delivery_date)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusColor(po.status)} className="capitalize">{po.status.replace('_', ' ')}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function PurchasingLayout() {
  return (
    <div className="flex flex-col h-full space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Purchasing & Receiving</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage suppliers, create purchase orders, and receive stock (GRN).
        </p>
      </div>

      <Tabs defaultValue="po" className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="po">Purchase Orders</TabsTrigger>
          <TabsTrigger value="grn">Goods Receipt Note (GRN)</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
        </TabsList>

        <TabsContent value="po" className="flex-1 mt-4">
          <POList />
        </TabsContent>

        <TabsContent value="grn" className="flex-1 mt-4">
          <GrnForm />
        </TabsContent>
        
        <TabsContent value="suppliers" className="flex-1 mt-4">
          <SupplierList />
        </TabsContent>
      </Tabs>
    </div>
  );
}
