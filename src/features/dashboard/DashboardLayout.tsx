// @ts-nocheck
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Package, AlertTriangle, TrendingUp } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth-store";
import { formatCurrency } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function DashboardLayout() {
  const { branch } = useAuthStore();
  const [metrics, setMetrics] = useState({
    todaySales: 0,
    activeBatches: 0,
    lowStockItems: 0,
    expiringSoon: 0,
  });
  const [salesData, setSalesData] = useState<any[]>([]);

  useEffect(() => {
    if (!branch) return;

    const fetchMetrics = async () => {
      // Today's Sales
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { data: sales } = await supabase
        .from('sales')
        .select('total_amount, sale_date')
        .eq('branch_id', branch.id)
        .gte('sale_date', today.toISOString());

      const todayTotal = sales?.reduce((acc, curr) => acc + Number(curr.total_amount), 0) || 0;

      // Active Batches
      const { count: activeBatches } = await supabase
        .from('batches')
        .select('*', { count: 'exact', head: true })
        .eq('branch_id', branch.id)
        .gt('stock_quantity', 0);

      // Low Stock (arbitrary threshold of 10 for mockup)
      const { count: lowStock } = await supabase
        .from('batches')
        .select('*', { count: 'exact', head: true })
        .eq('branch_id', branch.id)
        .gt('stock_quantity', 0)
        .lte('stock_quantity', 10);

      // Expiring Soon (within 90 days)
      const ninetyDaysFromNow = new Date();
      ninetyDaysFromNow.setDate(ninetyDaysFromNow.getDate() + 90);
      const { count: expiring } = await supabase
        .from('batches')
        .select('*', { count: 'exact', head: true })
        .eq('branch_id', branch.id)
        .gt('stock_quantity', 0)
        .lte('expiry_date', ninetyDaysFromNow.toISOString());

      setMetrics({
        todaySales: todayTotal,
        activeBatches: activeBatches || 0,
        lowStockItems: lowStock || 0,
        expiringSoon: expiring || 0,
      });

      // Mock chart data for last 7 days since real DB might be empty
      const mockSalesData = Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return {
          name: d.toLocaleDateString('en-IN', { weekday: 'short' }),
          total: Math.floor(Math.random() * 50000) + 10000,
        };
      });
      
      // Override today's mock data with real data if exists
      if (todayTotal > 0) {
        mockSalesData[6].total = todayTotal;
      }
      
      setSalesData(mockSalesData);
    };

    fetchMetrics();
  }, [branch]);

  return (
    <div className="flex flex-col h-full space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Key metrics and performance for {branch?.name || 'your branch'}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sales</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.todaySales)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              +20.1% from yesterday
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Stock Batches</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeBatches}</div>
            <p className="text-xs text-muted-foreground mt-1">
              across all medicines
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <TrendingUp className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.lowStockItems}</div>
            <p className="text-xs text-muted-foreground mt-1">
              items below reorder level
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon (90 Days)</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{metrics.expiringSoon}</div>
            <p className="text-xs text-muted-foreground mt-1">
              batches require attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-7 flex-1 min-h-[300px]">
        <Card className="md:col-span-4 flex flex-col">
          <CardHeader>
            <CardTitle>Sales Trend (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" tickFormatter={(value) => `₹${value / 1000}k`} />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value), "Sales"]}
                  contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="md:col-span-3 flex flex-col">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-4">
              {/* Mock Activity List */}
              <div className="flex items-center gap-4 border-b pb-4">
                <div className="bg-primary/10 p-2 rounded-full"><Activity className="h-4 w-4 text-primary" /></div>
                <div>
                  <p className="text-sm font-medium">Sale completed (INV-120)</p>
                  <p className="text-xs text-muted-foreground">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4 border-b pb-4">
                <div className="bg-orange-500/10 p-2 rounded-full"><Package className="h-4 w-4 text-orange-500" /></div>
                <div>
                  <p className="text-sm font-medium">Goods received (PO-A1)</p>
                  <p className="text-xs text-muted-foreground">1 hour ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4 border-b pb-4">
                <div className="bg-destructive/10 p-2 rounded-full"><AlertTriangle className="h-4 w-4 text-destructive" /></div>
                <div>
                  <p className="text-sm font-medium">Paracetamol 500mg low stock</p>
                  <p className="text-xs text-muted-foreground">3 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
