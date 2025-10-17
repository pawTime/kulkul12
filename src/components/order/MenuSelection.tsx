import { useState } from "react";
import { MenuItem } from "@/data/menu";
import { MenuItemCard } from "./MenuItemCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type CartItem = MenuItem & {
  quantity: number;
  notes?: string;
};

interface MenuSelectionProps {
  menuItems: MenuItem[];
  cart: CartItem[];
  onAddToCart: (item: MenuItem, quantity: number, notes?: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
}

export const MenuSelection = ({ menuItems, cart, onAddToCart, onUpdateQuantity }: MenuSelectionProps) => {
  const categories = Array.from(new Set(menuItems.map(item => item.category)));
  const [selectedCategory, setSelectedCategory] = useState(categories[0] || "");

  const getCartQuantity = (itemId: string) => {
    const cartItem = cart.find(item => item.id === itemId);
    return cartItem?.quantity || 0;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Menu</h2>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="w-full grid grid-cols-2 lg:grid-cols-4 h-auto">
          {categories.map(category => (
            <TabsTrigger 
              key={category} 
              value={category}
              className="text-sm py-2"
            >
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map(category => (
          <TabsContent key={category} value={category} className="mt-6">
            <div className="grid gap-4">
              {menuItems
                .filter(item => item.category === category)
                .map(item => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    cartQuantity={getCartQuantity(item.id)}
                    onAddToCart={onAddToCart}
                    onUpdateQuantity={onUpdateQuantity}
                  />
                ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
