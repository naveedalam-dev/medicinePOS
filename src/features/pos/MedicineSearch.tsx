import { useState, useEffect, useRef } from "react";
import { Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useDebounce } from "@/hooks/use-debounce";
import { useKeyboardShortcut } from "@/hooks/use-keyboard-shortcut";
import { supabase } from "@/lib/supabase";
import { useCartStore } from "@/stores/cart-store";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export function MedicineSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 300);
  const { addItem } = useCartStore();

  useKeyboardShortcut({ key: "F1" }, () => {
    searchInputRef.current?.focus();
  });

  useEffect(() => {
    const fetchMedicines = async () => {
      if (!debouncedQuery || debouncedQuery.length < 2) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      try {
        // Using ilike for simple search. In production with a huge DB, 
        // you'd use Postgres Full Text Search (to_tsvector)
        const { data, error } = await supabase
          .from("medicines")
          .select("*")
          .or(`name.ilike.%${debouncedQuery}%,generic_name.ilike.%${debouncedQuery}%,composition.ilike.%${debouncedQuery}%`)
          .eq("is_active", true)
          .limit(10);

        if (error) throw error;
        setResults(data || []);
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMedicines();
  }, [debouncedQuery]);

  const handleAdd = (med: any) => {
    addItem({
      medicine_id: med.id,
      name: med.name,
      unit_price: 0, // Should be fetched from latest batch MRP in reality
      mrp: 0,
      gst_rate: med.gst_rate,
      requires_prescription: med.requires_prescription,
      units_per_pack: med.units_per_pack
    });
    setQuery("");
    searchInputRef.current?.focus();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          ref={searchInputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search medicines by name, generic, or composition... (F1)"
          className="pl-10 h-12 text-lg shadow-sm"
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-2 pb-2">
        {isLoading && (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))}
          </div>
        )}

        {!isLoading && results.length > 0 && (
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {results.map((med) => (
              <div 
                key={med.id} 
                className="flex flex-col justify-between p-4 bg-card border rounded-lg hover:border-primary/50 hover:shadow-sm transition-all"
              >
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-lg line-clamp-1">{med.name}</h3>
                    {med.requires_prescription && (
                      <Badge variant="destructive" className="text-[10px]">Rx</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-1 mb-2" title={med.composition}>
                    {med.generic_name || med.composition}
                  </p>
                </div>
                
                <div className="flex items-center justify-between mt-2 pt-2 border-t">
                  <div className="text-sm">
                    <span className="text-muted-foreground">GST: </span>
                    <span className="font-medium">{med.gst_rate}%</span>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => handleAdd(med)}
                    className="h-8 gap-1"
                  >
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && query.length >= 2 && results.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No medicines found matching "{query}"
          </div>
        )}
      </div>
    </div>
  );
}
