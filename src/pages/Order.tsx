import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowLeft } from "lucide-react";
import { GuestTypeSelect } from "@/components/order/GuestTypeSelect";
import { GuestInfoForm } from "@/components/order/GuestInfoForm";
import { MenuSelection } from "@/components/order/MenuSelection";
import { OrderSummary } from "@/components/order/OrderSummary";
import { useStockStore } from "@/store/stock";
import { LocationRestriction } from "@/components/order/LocationRestriction";
import { MenuItem } from "@/data/menu";

export type { MenuItem };

export type CartItem = MenuItem & {
  quantity: number;
  notes?: string;
};

export default function Order() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const tableCode = searchParams.get("table");

  const [loading, setLoading] = useState(true);
  const [tableData, setTableData] = useState<any>(null);
  const items = useStockStore((state) => state.items);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [step, setStep] = useState<"guest-type" | "guest-info" | "menu">("guest-type");
  const [isInhouse, setIsInhouse] = useState<boolean | null>(null);
  const [guestInfo, setGuestInfo] = useState({ roomNumber: "", guestName: "" });

  // hasil geofence dari LocationRestriction
  const [canOrder, setCanOrder] = useState(false);

  useEffect(() => {
    // Simulate table verification (pure frontend)
    const verifyTable = async () => {
      setLoading(true);
      if (tableCode) {
        setTimeout(() => {
          setTableData({
            table_number: tableCode,
            rvc_name: "Main Restaurant",
          });
          setLoading(false);
        }, 500);
      } else {
        setLoading(false);
      }
    };
    verifyTable();
  }, [tableCode]);

  const handleGuestTypeSelect = (inhouse: boolean) => {
    setIsInhouse(inhouse);
    setStep(inhouse ? "guest-info" : "menu");
  };

  const handleGuestInfoSubmit = (info: { roomNumber: string; guestName: string }) => {
    setGuestInfo(info);
    setStep("menu");
  };

  const handleAddToCart = (item: MenuItem, quantity: number, notes?: string) => {
    const soldOut = item.stock <= 0 || !item.available;
    if (soldOut) return;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + quantity, notes } : i
        );
      }
      return [...prev, { ...item, quantity, notes }];
    });
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== itemId));
    } else {
      setCart((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
    }
  };

  const handleOrderComplete = () => {
    setCart([]);
    setStep("guest-type");
    setIsInhouse(null);
    setGuestInfo({ roomNumber: "", guestName: "" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!tableCode || !tableData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Table Not Found</h1>
        </div>
        <p className="text-muted-foreground mb-4">
          Please scan a valid QR code to access the menu.
        </p>
        <Button onClick={() => navigate("/")} className="btn-primary">
          Go Home
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-32">
      {/* Header */}
      <header className="bg-card border-b sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-foreground">{tableData.rvc_name}</h1>
              <p className="text-sm text-muted-foreground">Table {tableData.table_number}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Location guard (geofence) */}
      <div className="container mx-auto px-4 py-4">
        <LocationRestriction
          center={{ lat: -8.777123, lng: 115.165987 }}  // GANTI dengan koordinat Google Maps kamu
          radiusM={100000000}                                  // atur radius (meter): 300 / 500 / 1000 / dst.
          onLocationChange={setCanOrder}
        />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6">
        {step === "guest-type" && <GuestTypeSelect onSelect={handleGuestTypeSelect} />}

        {step === "guest-info" && (
          <GuestInfoForm
            onSubmit={handleGuestInfoSubmit}
            onBack={() => setStep("guest-type")}
          />
        )}

        {step === "menu" && (
          <MenuSelection
            menuItems={items}
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
          />
        )}
      </div>

      {/* Order Summary */}
      {cart.length > 0 && (
        <OrderSummary
          cart={cart}
          tableData={tableData}
          isInhouse={isInhouse || false}
          guestInfo={guestInfo}
          locationAllowed={canOrder}     // <- pakai hasil dari LocationRestriction
          onOrderComplete={handleOrderComplete}
        />
      )}
    </div>
  );
}
