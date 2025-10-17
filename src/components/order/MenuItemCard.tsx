import { useState } from "react";
import { MenuItem } from "@/data/menu";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Plus, Minus, X } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
  cartQuantity: number;
  onAddToCart: (item: MenuItem, quantity: number, notes?: string) => void;
  onUpdateQuantity: (itemId: string, quantity: number) => void;
}

export const MenuItemCard = ({ item, cartQuantity, onAddToCart, onUpdateQuantity }: MenuItemCardProps) => {
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const soldOut = item.stock <= 0 || !item.available;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleAdd = () => {
    onAddToCart(item, quantity, notes);
    setQuantity(1);
    setNotes("");
    setDialogOpen(false);
  };

  return (
    <Card className={`p-4 hover:shadow-md transition-all relative ${soldOut ? "opacity-60" : ""}`}>
      {/* Sold Out Overlay */}
      {soldOut && (
        <div className="absolute top-2 right-2 z-10">
          <Badge variant="destructive" className="flex items-center gap-1">
            <X className="h-3 w-3" />
            Sold Out
          </Badge>
        </div>
      )}
      
      <div className="flex gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-lg">{item.name}</h3>
          {item.description && (
            <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
          )}
          <p className="text-primary font-bold mt-2">{formatPrice(item.price)}</p>
        </div>

        <div className="flex flex-col gap-2 items-end">
          {cartQuantity > 0 ? (
            <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onUpdateQuantity(item.id, cartQuantity - 1)}
                className="h-8 w-8 p-0"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="font-semibold min-w-[2rem] text-center">{cartQuantity}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onUpdateQuantity(item.id, cartQuantity + 1)}
                className="h-8 w-8 p-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                      <DialogTrigger asChild>
                        <Button size="sm" className="btn-primary" disabled={soldOut}>
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{item.name}</DialogTitle>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div>
                    <Label>Quantity</Label>
                    <div className="flex items-center gap-4 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="h-10 w-10 p-0"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-20 text-center"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setQuantity(quantity + 1)}
                        className="h-10 w-10 p-0"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="notes">Special Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="e.g., No spicy, Extra sauce..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="font-semibold">Total:</span>
                    <span className="text-xl font-bold text-primary">
                      {formatPrice(item.price * quantity)}
                    </span>
                  </div>

                  <Button onClick={handleAdd} className="w-full btn-primary">
                    Add to Order
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
                  </div>
                </TooltipTrigger>
                {soldOut && (
                  <TooltipContent>
                    <p>Out of stock</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          )}
        </div>
      </div>
    </Card>
  );
};
