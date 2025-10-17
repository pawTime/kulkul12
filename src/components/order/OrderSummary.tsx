import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ShoppingCart } from "lucide-react";
import { MenuItem } from "@/data/menu";
import { formatCurrency } from "@/utils/distance";
import { useStockStore } from "@/store/stock";

export type CartItem = MenuItem & {
  quantity: number;
  notes?: string;
};

interface OrderSummaryProps {
  cart: CartItem[];
  tableData: any;
  isInhouse: boolean;
  guestInfo: { roomNumber: string; guestName: string };
  locationAllowed: boolean;
  onOrderComplete: () => void;
}

export const OrderSummary = ({
  cart,
  tableData,
  isInhouse,
  guestInfo,
  locationAllowed,
  onOrderComplete,
}: OrderSummaryProps) => {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const dec = useStockStore((state) => state.dec);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.11; // 11% tax
  const service = subtotal * 0.05; // 5% service
  const total = subtotal + tax + service;

  const handleSubmitOrder = async () => {
    if (!locationAllowed) {
      toast({
        title: "Location Required",
        description: "You must be within 300m of the venue to place orders.",
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);

    try {
      // Simulate order submission delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Decrease stock for each item
      cart.forEach((item) => {
        for (let i = 0; i < item.quantity; i++) {
          dec(item.id);
        }
      });

      // Generate order ID
      const orderId = `ORD-${Date.now().toString().slice(-6)}`;

      // Store order in localStorage (demo)
      const orders = JSON.parse(localStorage.getItem("orders") || "[]");
      orders.push({
        id: orderId,
        table: tableData.table_number,
        rvc: tableData.rvc_name,
        type: isInhouse ? "inhouse" : "walkin",
        guest: isInhouse ? guestInfo : null,
        items: cart.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          notes: item.notes,
        })),
        subtotal,
        tax,
        service,
        total,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("orders", JSON.stringify(orders));

      toast({
        title: "Order Placed Successfully!",
        description: `Order ID: ${orderId}. Your order is being prepared.`,
      });

      onOrderComplete();
    } catch (error: any) {
      toast({
        title: "Error Submitting Order",
        description: error.message || "An error occurred",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          size="lg"
          className="fixed bottom-6 right-6 rounded-full h-14 w-14 bg-primary text-white shadow-lg hover:scale-105 transition-transform"
        >
          <ShoppingCart className="h-6 w-6" />
          {cart.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-destructive text-white text-xs rounded-full px-1.5 py-0.5">
              {cart.length}
            </span>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Order Summary
          </DialogTitle>
        </DialogHeader>

        <Card className="p-4 shadow-none border-none">
          <div className="space-y-3 text-sm">
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-center py-6">
                Your cart is empty
              </p>
            ) : (
              <>
                {cart.map((item, i) => (
                  <div key={i} className="flex justify-between items-start border-b pb-1">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} × {formatCurrency(item.price)}
                        {item.notes && <span> • {item.notes}</span>}
                      </p>
                    </div>
                    <p className="font-semibold">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                ))}

                <div className="border-t pt-3 space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax (11%)</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Service (5%)</span>
                    <span>{formatCurrency(service)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg pt-2 border-t">
                    <span>Total</span>
                    <span className="text-primary">{formatCurrency(total)}</span>
                  </div>
                </div>

                <Button
                  onClick={handleSubmitOrder}
                  disabled={submitting || !locationAllowed}
                  className="w-full btn-primary h-11 text-base mt-4"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Placing Order...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>

                {!locationAllowed && (
                  <p className="text-center text-sm text-destructive mt-2">
                    Location verification required to place order
                  </p>
                )}
              </>
            )}
          </div>
        </Card>
      </DialogContent>
    </Dialog>
  );
};
