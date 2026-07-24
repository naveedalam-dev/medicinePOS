import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Truck, 
  Users, 
  BarChart3, 
  Settings 
} from "lucide-react";

const navItems = [
  { name: "Dashboard", to: "/", icon: LayoutDashboard },
  { name: "POS Checkout", to: "/pos", icon: ShoppingCart },
  { name: "Inventory", to: "/inventory", icon: Package },
  { name: "Purchasing", to: "/purchasing", icon: Truck },
  { name: "Customers", to: "/customers", icon: Users },
  { name: "Reports", to: "/reports", icon: BarChart3 },
  { name: "Settings", to: "/settings", icon: Settings },
];

export function Sidebar() {
  return (
    <aside className="w-64 border-r bg-card flex flex-col">
      <div className="h-16 flex items-center px-6 border-b">
        <div className="flex items-center gap-2 text-primary">
          <ShoppingCart className="h-6 w-6" />
          <span className="font-bold text-lg tracking-tight">MedShop POS</span>
        </div>
      </div>
      
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )
            }
          >
            <item.icon className="h-4 w-4" />
            {item.name}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t">
        <div className="text-xs text-muted-foreground text-center">
          MedShop POS v1.0
        </div>
      </div>
    </aside>
  );
}
