import { useAuthStore } from "@/stores/auth-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, MapPin, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function Header() {
  const { staff, branch, signOut } = useAuthStore();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    root.classList.toggle("dark");
    setIsDark(!isDark);
  };

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        {/* Branch Context */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground bg-accent/50 px-3 py-1.5 rounded-full">
          <MapPin className="h-4 w-4" />
          <span className="font-medium text-foreground">
            {branch?.name || "Main Branch"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <div className="h-6 w-px bg-border" />

        {/* User Profile */}
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-medium leading-none">
              {staff?.full_name || "Naveed (Owner)"}
            </p>
            <p className="text-xs text-muted-foreground mt-1 capitalize">
              {staff?.role || "Owner"}
            </p>
          </div>
          <Avatar className="h-8 w-8">
            <AvatarImage src="" alt="User" />
            <AvatarFallback className="bg-primary/20 text-primary text-xs">
              {staff?.full_name?.charAt(0) || "N"}
            </AvatarFallback>
          </Avatar>
        </div>

        {/* Logout */}
        <Button variant="ghost" size="icon" onClick={() => signOut()} className="text-muted-foreground hover:text-destructive">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
