import { useState, useMemo } from "react";
import { useStockStore } from "@/store/stock";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Plus, Minus, Download, Upload, RotateCcw, CheckCircle, XCircle } from "lucide-react";
import { formatCurrency } from "@/utils/distance";
import { toast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function CashierStock() {
  const navigate = useNavigate();
  const { items, setStock, inc, dec, toggleAvailable, bulkSet, resetDaily, exportData, importData } = useStockStore();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Get unique categories
  const categories = useMemo(() => {
    const cats = new Set(items.map((item) => item.category));
    return ["all", ...Array.from(cats)];
  }, [items]);

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [items, search, categoryFilter]);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `stock-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Export Successful",
      description: "Stock data exported to JSON file",
    });
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const content = event.target?.result as string;
          importData(content);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleSetAllAvailable = () => {
    bulkSet(categoryFilter === "all" ? undefined : categoryFilter, () => ({ available: true }));
  };

  const handleStockInput = (id: string, value: string) => {
    const stock = parseInt(value);
    if (!isNaN(stock)) {
      setStock(id, stock);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Stock Management</h1>
              <p className="text-sm text-muted-foreground">Manage inventory and availability</p>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap gap-2 mt-3">
            <Button size="sm" variant="outline" onClick={handleSetAllAvailable}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Set All Available
            </Button>
            <Button size="sm" variant="outline" onClick={resetDaily}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset Daily Stock
            </Button>
            <Button size="sm" variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export JSON
            </Button>
            <Button size="sm" variant="outline" onClick={handleImport}>
              <Upload className="h-4 w-4 mr-2" />
              Import JSON
            </Button>
          </div>
        </div>
      </header>

      {/* Stock List */}
      <div className="container mx-auto px-4 py-6">
        <div className="space-y-3">
          {filteredItems.map((item) => {
            const soldOut = item.stock <= 0 || !item.available;
            return (
              <Card key={item.id} className={`p-4 ${soldOut ? "opacity-60" : ""}`}>
                <div className="flex items-center gap-4">
                  {/* Item Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-base truncate">{item.name}</h3>
                      {soldOut && (
                        <Badge variant="destructive" className="shrink-0">
                          Sold Out
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-muted-foreground">{item.category}</span>
                      <span className="text-primary font-semibold">{formatCurrency(item.price)}</span>
                    </div>
                  </div>

                  {/* Stock Controls */}
                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => dec(item.id)}
                      disabled={item.stock <= 0}
                      className="h-8 w-8"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      min="0"
                      value={item.stock}
                      onChange={(e) => handleStockInput(item.id, e.target.value)}
                      className="w-16 text-center h-8"
                    />
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => inc(item.id)}
                      className="h-8 w-8"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Availability Toggle */}
                  <Button
                    size="icon"
                    variant={item.available ? "default" : "destructive"}
                    onClick={() => toggleAvailable(item.id)}
                    className="h-8 w-8 shrink-0"
                  >
                    {item.available ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No items found matching your search criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
