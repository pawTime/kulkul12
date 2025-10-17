import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MenuItem, initialMenuData } from "@/data/menu";
import { toast } from "@/hooks/use-toast";

interface StockStore {
  items: MenuItem[];
  getItems: () => MenuItem[];
  setStock: (id: string, stock: number) => void;
  inc: (id: string) => void;
  dec: (id: string) => void;
  toggleAvailable: (id: string) => void;
  bulkSet: (category: string | undefined, updater: (item: MenuItem) => Partial<MenuItem>) => void;
  resetDaily: () => void;
  exportData: () => string;
  importData: (jsonString: string) => void;
}

export const useStockStore = create<StockStore>()(
  persist(
    (set, get) => ({
      items: initialMenuData,

      getItems: () => get().items,

      setStock: (id: string, stock: number) => {
        set((state) => {
          const item = state.items.find((i) => i.id === id);
          const wasSoldOut = item && (item.stock <= 0 || !item.available);
          
          const newItems = state.items.map((item) =>
            item.id === id ? { ...item, stock: Math.max(0, stock) } : item
          );
          
          const updatedItem = newItems.find((i) => i.id === id);
          const isNowSoldOut = updatedItem && (updatedItem.stock <= 0 || !updatedItem.available);
          
          if (!wasSoldOut && isNowSoldOut) {
            toast({
              title: "Item Sold Out",
              description: `${updatedItem.name} is now out of stock`,
              variant: "destructive",
            });
          }
          
          return { items: newItems };
        });
      },

      inc: (id: string) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, stock: item.stock + 1 } : item
          ),
        }));
      },

      dec: (id: string) => {
        set((state) => {
          const item = state.items.find((i) => i.id === id);
          const wasSoldOut = item && (item.stock <= 0 || !item.available);
          
          const newItems = state.items.map((item) =>
            item.id === id ? { ...item, stock: Math.max(0, item.stock - 1) } : item
          );
          
          const updatedItem = newItems.find((i) => i.id === id);
          const isNowSoldOut = updatedItem && updatedItem.stock <= 0;
          
          if (!wasSoldOut && isNowSoldOut) {
            toast({
              title: "Item Sold Out",
              description: `${updatedItem.name} is now out of stock`,
              variant: "destructive",
            });
          }
          
          return { items: newItems };
        });
      },

      toggleAvailable: (id: string) => {
        set((state) => {
          const item = state.items.find((i) => i.id === id);
          const willBeSoldOut = item && item.available;
          
          const newItems = state.items.map((item) =>
            item.id === id ? { ...item, available: !item.available } : item
          );
          
          const updatedItem = newItems.find((i) => i.id === id);
          
          if (willBeSoldOut && updatedItem) {
            toast({
              title: "Item Marked Unavailable",
              description: `${updatedItem.name} is now marked as sold out`,
              variant: "destructive",
            });
          } else if (updatedItem) {
            toast({
              title: "Item Available Again",
              description: `${updatedItem.name} is now available`,
            });
          }
          
          return { items: newItems };
        });
      },

      bulkSet: (category: string | undefined, updater: (item: MenuItem) => Partial<MenuItem>) => {
        set((state) => ({
          items: state.items.map((item) => {
            if (category && item.category !== category) return item;
            return { ...item, ...updater(item) };
          }),
        }));
        toast({
          title: "Bulk Update Applied",
          description: category ? `Updated all items in ${category}` : "Updated all items",
        });
      },

      resetDaily: () => {
        set((state) => ({
          items: state.items.map((item) => ({
            ...item,
            stock: 50, // Reset to default stock
            available: true,
          })),
        }));
        toast({
          title: "Daily Reset Complete",
          description: "All items reset to default stock (50) and marked available",
        });
      },

      exportData: () => {
        return JSON.stringify(get().items, null, 2);
      },

      importData: (jsonString: string) => {
        try {
          const data = JSON.parse(jsonString) as MenuItem[];
          set({ items: data });
          toast({
            title: "Import Successful",
            description: `Imported ${data.length} items`,
          });
        } catch (error) {
          toast({
            title: "Import Failed",
            description: "Invalid JSON format",
            variant: "destructive",
          });
        }
      },
    }),
    {
      name: "stock-storage",
    }
  )
);
