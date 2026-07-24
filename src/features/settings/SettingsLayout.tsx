import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Printer, Store, Settings2, Database } from "lucide-react";
import { toast } from "sonner";

export function SettingsLayout() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      toast.success("Settings saved successfully");
      setIsSaving(false);
    }, 800);
  };

  return (
    <div className="flex flex-col h-full space-y-6 min-w-0">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage application configuration, printer settings, and store details.
        </p>
      </div>

      <Tabs defaultValue="general" className="flex-1 flex flex-col">
        <TabsList className="w-fit">
          <TabsTrigger value="general" className="gap-2"><Store className="h-4 w-4" /> General</TabsTrigger>
          <TabsTrigger value="printer" className="gap-2"><Printer className="h-4 w-4" /> Hardware</TabsTrigger>
          <TabsTrigger value="advanced" className="gap-2"><Settings2 className="h-4 w-4" /> Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="flex-1 mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Branch Profile</CardTitle>
              <CardDescription>Update your store information which appears on receipts.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Store Name</Label>
                <Input defaultValue="Main Branch" />
              </div>
              <div className="space-y-2">
                <Label>Address Line 1</Label>
                <Input defaultValue="123 Health Ave, Medical District" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input defaultValue="+91 98765 43210" />
                </div>
                <div className="space-y-2">
                  <Label>GSTIN</Label>
                  <Input defaultValue="22AAAAA0000A1Z5" />
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="printer" className="flex-1 mt-4">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Printer Configuration</CardTitle>
              <CardDescription>Setup thermal receipt printing and barcode scanners.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Auto-Print Receipts</Label>
                  <p className="text-sm text-muted-foreground">Automatically trigger print dialog after checkout.</p>
                </div>
                <Switch defaultChecked />
              </div>
              
              <div className="space-y-2">
                <Label>Paper Size</Label>
                <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                  <option>80mm (Thermal)</option>
                  <option>58mm (Thermal)</option>
                  <option>A4 (Standard)</option>
                </select>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="space-y-0.5">
                  <Label>Barcode Scanner Input</Label>
                  <p className="text-sm text-muted-foreground">Listen for continuous keyboard emulation.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button onClick={handleSave} disabled={isSaving}>Save Changes</Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="flex-1 mt-4">
          <Card className="max-w-2xl border-destructive/20">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2">
                <Database className="h-4 w-4" /> Danger Zone
              </CardTitle>
              <CardDescription>Local storage and cache management.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="space-y-1">
                  <p className="text-sm font-medium">Clear Local Cache</p>
                  <p className="text-xs text-muted-foreground">Removes held carts and offline data stored in IndexedDB.</p>
                </div>
                <Button variant="outline" className="text-destructive">Clear Data</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
