import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, FileText } from "lucide-react";

export function ReportsLayout() {
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0]
  });

  return (
    <div className="flex flex-col h-full space-y-6 min-w-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Generate and export sales, inventory, and tax reports.
          </p>
        </div>
        <div className="flex items-center gap-4 bg-card p-2 rounded-lg border">
          <Input 
            type="date" 
            value={dateRange.from}
            onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
            className="w-36 h-8"
          />
          <span className="text-muted-foreground text-sm">to</span>
          <Input 
            type="date" 
            value={dateRange.to}
            onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
            className="w-36 h-8"
          />
        </div>
      </div>

      <Tabs defaultValue="sales" className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="sales">Sales & Revenue</TabsTrigger>
          <TabsTrigger value="inventory">Inventory Valuation</TabsTrigger>
          <TabsTrigger value="tax">Tax & GST</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="flex-1 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Daily Sales Summary</CardTitle>
                <CardDescription>Aggregate sales grouped by day.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full gap-2" variant="outline">
                  <Download className="h-4 w-4" /> Export CSV
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Category Performance</CardTitle>
                <CardDescription>Sales broken down by medicine category.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full gap-2" variant="outline">
                  <Download className="h-4 w-4" /> Export CSV
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Cashier Report</CardTitle>
                <CardDescription>Transactions and totals by staff member.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full gap-2" variant="outline">
                  <Download className="h-4 w-4" /> Export CSV
                </Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="mt-8 flex items-center justify-center h-64 border rounded-lg border-dashed text-muted-foreground flex-col">
            <FileText className="h-10 w-10 mb-4 opacity-50" />
            <p>Select a report to generate a detailed view here.</p>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="flex-1 mt-4">
          <div className="flex items-center justify-center h-full border rounded-lg text-muted-foreground bg-card">
            Inventory Valuation Report coming soon.
          </div>
        </TabsContent>

        <TabsContent value="tax" className="flex-1 mt-4">
          <div className="flex items-center justify-center h-full border rounded-lg text-muted-foreground bg-card">
            GST Output/Input Report coming soon.
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
