import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MedicineCatalog } from "./MedicineCatalog";
import { BatchList } from "./BatchList";

export function InventoryLayout() {
  return (
    <div className="flex flex-col h-full space-y-6 min-w-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Manage medicines, monitor batches, and handle stock adjustments.
          </p>
        </div>
      </div>

      <Tabs defaultValue="catalog" className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="catalog">Medicine Catalog</TabsTrigger>
          <TabsTrigger value="batches">Batch & Expiry Monitoring</TabsTrigger>
          <TabsTrigger value="adjustments">Stock Adjustments</TabsTrigger>
        </TabsList>

        <TabsContent value="catalog" className="flex-1 mt-4">
          <MedicineCatalog />
        </TabsContent>

        <TabsContent value="batches" className="flex-1 mt-4">
          <BatchList />
        </TabsContent>
        
        <TabsContent value="adjustments" className="flex-1 mt-4">
          <div className="flex items-center justify-center h-48 border rounded-lg text-muted-foreground bg-card">
            Stock Adjustment module coming soon (Phase 2 completion)
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
