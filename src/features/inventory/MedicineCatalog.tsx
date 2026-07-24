import { useState, useEffect } from "react";
import { Plus, Search, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MedicineForm } from "./MedicineForm";
import { supabase } from "@/lib/supabase";
import { useDebounce } from "@/hooks/use-debounce";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function MedicineCatalog() {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<any | null>(null);

  const fetchMedicines = async () => {
    setIsLoading(true);
    let q = supabase.from("medicines").select("*").order("name");
    
    if (debouncedSearch) {
      q = q.ilike("name", `%${debouncedSearch}%`);
    }
    
    const { data, error } = await q.limit(50);
    if (!error && data) {
      setMedicines(data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchMedicines();
  }, [debouncedSearch]);

  const handleEdit = (med: any) => {
    setSelectedMedicine(med);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setSelectedMedicine(null);
    setIsFormOpen(true);
  };

  return (
    <div className="bg-card border rounded-lg shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between gap-4">
        <div className="relative w-72">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search catalog..." 
            className="pl-8" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Add Medicine
        </Button>
      </div>

      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="bg-muted/50 sticky top-0">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Generic / Composition</TableHead>
              <TableHead>Pack Size</TableHead>
              <TableHead>GST</TableHead>
              <TableHead>Rx</TableHead>
              <TableHead className="w-[80px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                  <TableCell></TableCell>
                </TableRow>
              ))
            ) : medicines.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center h-32 text-muted-foreground">
                  No medicines found in the catalog.
                </TableCell>
              </TableRow>
            ) : (
              medicines.map((med) => (
                <TableRow key={med.id}>
                  <TableCell className="font-medium">{med.name}</TableCell>
                  <TableCell className="text-muted-foreground truncate max-w-[200px]" title={med.composition}>
                    {med.generic_name || med.composition || "-"}
                  </TableCell>
                  <TableCell>{med.units_per_pack}</TableCell>
                  <TableCell>{med.gst_rate}%</TableCell>
                  <TableCell>
                    {med.requires_prescription && <Badge variant="destructive">Rx</Badge>}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(med)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <MedicineForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        medicine={selectedMedicine}
        onSuccess={fetchMedicines}
      />
    </div>
  );
}
