// src/pages/Dashboard.tsx
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { OrderCard } from "@/components/dashboard/OrderCard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

/** ====== TYPE yang cocok untuk OrderCard (tanpa Supabase) ====== */
export type Order = {
  id: string;
  short_id: string;
  table_id?: string; // tidak dipakai pada local
  tables: { code: string };
  order_type: "inhouse" | "walkin";
  room_number: string | null;
  guest_name: string | null;
  subtotal: number;
  tax: number;
  service: number;
  total: number;
  status: "NEW" | "PRINTED" | "DONE" | "CANCELLED";
  print_count: number;
  last_printed_at: string | null;
  special_notes?: string | null;
  created_at: string;
  order_items: Array<{
    menu_item_name: string;
    quantity: number;
    unit_price: number;
    item_notes: string | null;
  }>;
};

/** ====== Bentuk data yang disimpan oleh OrderSummary di localStorage ====== */
type LocalOrder = {
  id: string;
  table: string;
  rvc: string;
  type: "inhouse" | "walkin";
  guest?: { roomNumber?: string; guestName?: string } | null;
  items: { name: string; quantity: number; price: number; notes?: string }[];
  subtotal: number;
  tax: number;
  service: number;
  total: number;
  timestamp: string;
  // opsional, akan diisi saat aksi di OrderCard
  status?: "NEW" | "PRINTED" | "DONE" | "CANCELLED";
  print_count?: number;
  last_printed_at?: string | null;
};

function readLocalOrders(): LocalOrder[] {
  try {
    return JSON.parse(localStorage.getItem("orders") || "[]");
  } catch {
    return [];
  }
}

/** Mapping LocalOrder -> Order (agar cocok dirender OrderCard) */
function mapLocalToOrder(lo: LocalOrder): Order {
  const id = lo.id || `ORD-${Date.now().toString().slice(-6)}`;
  const short_id = (id || "").slice(-6).toUpperCase();

  return {
    id,
    short_id,
    tables: { code: String(lo.table) },
    order_type: lo.type === "inhouse" ? "inhouse" : "walkin",
    room_number: lo.guest?.roomNumber ?? null,
    guest_name: lo.guest?.guestName ?? null,
    subtotal: lo.subtotal,
    tax: lo.tax,
    service: lo.service,
    total: lo.total,
    status: lo.status ?? "NEW",
    print_count: lo.print_count ?? 0,
    last_printed_at: lo.last_printed_at ?? null,
    special_notes: null,
    created_at: lo.timestamp || new Date().toISOString(),
    order_items: (lo.items || []).map((it) => ({
      quantity: it.quantity,
      menu_item_name: it.name,
      unit_price: it.price,
      item_notes: it.notes ?? null,
    })),
  };
}

const Dashboard = () => {
  const { toast } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("OPEN");

  // untuk TTS "pesanan baru"
  const [hasInteracted, setHasInteracted] = useState(false);
  const prevNewCountRef = useRef<number>(0);

  const refreshFromLocal = () => {
    try {
      const raw = readLocalOrders();
      const mapped = raw.map(mapLocalToOrder);
      mapped.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setOrders(mapped);
    } catch (e: any) {
      toast({
        title: "Gagal membaca data lokal",
        description: e?.message || "Format localStorage tidak valid.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /** Init: baca local + dengarkan event perubahan lokal */
  useEffect(() => {
    refreshFromLocal();

    const onLocalUpdated = () => refreshFromLocal();
    window.addEventListener("orders-local-updated", onLocalUpdated as any);
    window.addEventListener("storage", onLocalUpdated);

    // aktifkan audio/tts setelah 1x interaksi (syarat autoplay browser)
    const enableAudio = () => setHasInteracted(true);
    document.addEventListener("click", enableAudio);
    document.addEventListener("touchstart", enableAudio);

    return () => {
      window.removeEventListener("orders-local-updated", onLocalUpdated as any);
      window.removeEventListener("storage", onLocalUpdated);
      document.removeEventListener("click", enableAudio);
      document.removeEventListener("touchstart", enableAudio);
    };
  }, []);

  /** TTS ketika jumlah NEW bertambah */
  useEffect(() => {
    const newCount = orders.filter((o) => o.status === "NEW").length;
    if (prevNewCountRef.current > 0 && newCount > prevNewCountRef.current && hasInteracted) {
      const synth = window.speechSynthesis;
      if (synth) {
        const u = new SpeechSynthesisUtterance("pesanan baru");
        u.lang = "id-ID";
        u.rate = 1.0;
        synth.speak(u);
      }
    }
    prevNewCountRef.current = newCount;
  }, [orders, hasInteracted]);

  const filteredOrders =
    statusFilter === "OPEN"
      ? orders.filter((o) => o.status === "NEW" || o.status === "PRINTED")
      : orders.filter((o) => o.status === statusFilter);

  const stats = {
    total: orders.length,
    open: orders.filter((o) => o.status === "NEW" || o.status === "PRINTED").length,
    new: orders.filter((o) => o.status === "NEW").length,
    done: orders.filter((o) => o.status === "DONE").length,
    cancelled: orders.filter((o) => o.status === "CANCELLED").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <DashboardHeader />

      <div className="max-w-7xl mx-auto p-6">
        <DashboardStats stats={stats} />

        <Tabs value={statusFilter} onValueChange={setStatusFilter} className="mt-6">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl mx-auto">
            <TabsTrigger value="OPEN" className="relative">
              Open
              {stats.open > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 min-w-5 px-1.5">
                  {stats.open}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="NEW" className="relative">
              New
              {stats.new > 0 && (
                <Badge variant="destructive" className="ml-2 h-5 min-w-5 px-1.5">
                  {stats.new}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="DONE" className="relative">
              Done
              {stats.done > 0 && (
                <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1.5">
                  {stats.done}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="CANCELLED" className="relative">
              Cancelled
              {stats.cancelled > 0 && (
                <Badge variant="outline" className="ml-2 h-5 min-w-5 px-1.5">
                  {stats.cancelled}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={statusFilter} className="mt-6">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No orders found</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredOrders.map((order) => (
                  <OrderCard key={order.id} order={order} onUpdate={refreshFromLocal} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
