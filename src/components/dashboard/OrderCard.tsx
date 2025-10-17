// src/components/OrderCard.tsx
import { useEffect, useRef, useState } from "react";
import { Order } from "@/pages/Dashboard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Printer, Eye, CheckCircle, XCircle, Clock, Home, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ttsEnqueue } from "@/utils/tts";

/** ====== Guard supaya satu order tidak di-announce berkali-kali ====== */
const NEW_ORDER_SOUND_MAX_AGE_MS = 2 * 60 * 1000; // 2 menit
const spokenIds: Set<string> = (window as any).__ewaiter_spoken_new_orders__ || new Set<string>();
(window as any).__ewaiter_spoken_new_orders__ = spokenIds;

/** ====== Helpers LocalStorage ====== */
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
  // opsional (akan kita tambahkan saat update)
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

function writeLocalOrders(orders: LocalOrder[]) {
  localStorage.setItem("orders", JSON.stringify(orders));
  // beri tahu UI lain untuk refresh
  window.dispatchEvent(new Event("orders-local-updated"));
}

function patchLocalOrder(id: string, patch: Partial<LocalOrder>) {
  const orders = readLocalOrders();
  const idx = orders.findIndex((o) => o.id === id);
  if (idx === -1) return false;
  const before = orders[idx];

  // pastikan field baru eksis walau sebelumnya belum ada
  const merged: LocalOrder = {
    ...before,
    status: patch.status ?? before.status ?? "NEW",
    print_count: patch.print_count ?? before.print_count ?? 0,
    last_printed_at: patch.last_printed_at ?? before.last_printed_at ?? null,
    ...patch,
  };

  orders[idx] = merged;
  writeLocalOrders(orders);
  return true;
}

/** ====== Komponen ====== */
interface OrderCardProps {
  order: Order;       // sudah dimap agar cocok (lihat contoh Dashboard local yang ku-berikan sebelumnya)
  onUpdate: () => void;
}

export const OrderCard = ({ order, onUpdate }: OrderCardProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  /** ===== Beep ringkas (fallback) ===== */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    const src = import.meta.env.VITE_SOUND_NEW_ORDER || "/sounds/that-was-quick-606.ogg";
    const a = new Audio(src);
    a.preload = "auto";
    a.volume = 0.9;
    audioRef.current = a;
  }, []);

  const playBeep = async () => {
    try {
      await audioRef.current?.play();
    } catch {
      // Fallback WebAudio kecil kalau autoplay terblokir
      try {
        const Ctx = (window.AudioContext || (window as any).webkitAudioContext) as any;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.02);
        osc.start();
        osc.stop(ctx.currentTime + 0.18);
      } catch {
        /* ignore */
      }
    }
    if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
  };

  /** ===== Format Rupiah ===== */
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);

  /** ===== TTS Pengumuman Order Baru (natural + berurutan) ===== */
  const announceNewOrder = () => {
    try {
      const firstItems = order.order_items
        .slice(0, 3)
        .map((i) => `${i.quantity} ${i.menu_item_name}`)
        .join(", ");
      const extra =
        order.order_items.length > 3 ? `, dan ${order.order_items.length - 3} item lainnya` : "";
      const kalimat = [
        "Ada pesanan baru.",
        `Meja ${order.tables.code}.`,
        `Total ${formatPrice(order.total)}.`,
        firstItems ? `Item: ${firstItems}${extra}.` : "",
      ]
        .filter(Boolean)
        .join(" ");

      ttsEnqueue(kalimat, {
        lang: "id-ID",
        voiceHint: "Bahasa Indonesia",
        rate: 0.98,
        pitch: 1.0,
        chunkPauseMs: 140, // jeda kecil antar potongan agar tidak patah
      });
    } catch {
      /* ignore */
    }
  };

  /** ===== Bunyi + Suara saat status NEW pertama kali terdeteksi ===== */
  useEffect(() => {
    if (order.status !== "NEW") return;
    if (spokenIds.has(order.id)) return;
    const createdAt =
      new Date(order.created_at).getTime?.() ?? Date.parse(order.created_at as any);
    const age = Date.now() - createdAt;
    if (Number.isFinite(age) && age <= NEW_ORDER_SOUND_MAX_AGE_MS) {
      spokenIds.add(order.id);
      // beep dulu, lalu suara
      playBeep().finally(() => {
        setTimeout(() => announceNewOrder(), 120);
      });
    }
  }, [order.id, order.status, order.created_at]);

  /** ===== Aksi: Print / Done / Cancel —> update localStorage ===== */
  const handlePrint = async (isReprint: boolean = false) => {
    setLoading(true);
    try {
      const newPrintCount = isReprint ? order.print_count : order.print_count + 1;

      patchLocalOrder(order.id, {
        status: "PRINTED",
        print_count: newPrintCount,
        last_printed_at: new Date().toISOString(),
      });

      toast({
        title: isReprint ? "Order Reprinted" : "Order Printed",
        description: `Order ${order.short_id} sent to printer.`,
      });

      // pengumuman kecil
      if (!isReprint) {
        ttsEnqueue(`Pesanan untuk meja ${order.tables.code} sedang diproses.`, {
          lang: "id-ID",
          voiceHint: "Bahasa Indonesia",
        });
      }

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Print Error",
        description: error?.message || "Failed to update local order.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDone = async () => {
    setLoading(true);
    try {
      patchLocalOrder(order.id, { status: "DONE" });

      toast({
        title: "Order Completed",
        description: `Order ${order.short_id} marked as done.`,
      });

      ttsEnqueue(`Pesanan meja ${order.tables.code} telah selesai.`, {
        lang: "id-ID",
        voiceHint: "Bahasa Indonesia",
      });

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update local order.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      patchLocalOrder(order.id, { status: "CANCELLED" });

      toast({
        title: "Order Cancelled",
        description: `Order ${order.short_id} has been cancelled.`,
      });

      ttsEnqueue(`Pesanan meja ${order.tables.code} dibatalkan.`, {
        lang: "id-ID",
        voiceHint: "Bahasa Indonesia",
      });

      onUpdate();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update local order.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  /** ===== Badge status (tetap) ===== */
  const getStatusBadge = () => {
    const statusConfig = {
      NEW: {
        variant: "default" as const,
        label: "New",
        color: "bg-warning/10 text-warning hover:bg-warning/20",
      },
      PRINTED: {
        variant: "secondary" as const,
        label: "Printed",
        color: "bg-secondary/10 text-secondary hover:bg-secondary/20",
      },
      DONE: {
        variant: "default" as const,
        label: "Done",
        color: "bg-success/10 text-success hover:bg-success/20",
      },
      CANCELLED: { variant: "destructive" as const, label: "Cancelled", color: "" },
    };

    const config = statusConfig[order.status as keyof typeof statusConfig];
    return (
      <Badge variant={config.variant} className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const unitPrice = (it: any) => Number(it.unit_price ?? it.price ?? 0);

  return (
    <Card className="p-4 hover:shadow-lg transition-all">
      <div className="space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-lg">#{order.short_id}</h3>
              {getStatusBadge()}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
              </span>
              <span>Table {order.tables.code}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {order.order_type === "inhouse" ? (
              <Badge variant="outline" className="gap-1">
                <Home className="h-3 w-3" />
                Inhouse
              </Badge>
            ) : (
              <Badge variant="outline" className="gap-1">
                <User className="h-3 w-3" />
                Walk-in
              </Badge>
            )}
          </div>
        </div>

        {order.order_type === "inhouse" && (
          <div className="text-sm bg-muted/50 p-2 rounded">
            <p>
              <strong>Room:</strong> {order.room_number}
            </p>
            <p>
              <strong>Guest:</strong> {order.guest_name}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <p className="text-sm font-semibold">Items:</p>
          {order.order_items.slice(0, 2).map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between text-sm">
              <span>
                {item.quantity}x {item.menu_item_name}
                {item.item_notes && (
                  <span className="text-muted-foreground italic"> ({item.item_notes})</span>
                )}
              </span>
              <span>{formatPrice(unitPrice(item) * item.quantity)}</span>
            </div>
          ))}
          {order.order_items.length > 2 && (
            <p className="text-sm text-muted-foreground">
              +{order.order_items.length - 2} more items
            </p>
          )}
        </div>

        <Separator />

        <div className="flex justify-between items-center font-bold">
          <span>Total</span>
          <span className="text-primary text-lg">{formatPrice(order.total)}</span>
        </div>

        <div className="flex gap-2 flex-wrap">
          {(order.status === "NEW" || order.status === "PRINTED") && (
            <>
              <Button size="sm" onClick={() => handlePrint(false)} disabled={loading} className="flex-1">
                <Printer className="h-4 w-4 mr-1" />
                Print
              </Button>

              <Button size="sm" onClick={handleDone} disabled={loading} className="flex-1" variant="outline">
                <CheckCircle className="h-4 w-4 mr-1" />
                Done
              </Button>

              <Button size="sm" variant="destructive" onClick={handleCancel} disabled={loading}>
                <XCircle className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </>
          )}

          {order.status === "DONE" && (
            <>
              <Button size="sm" onClick={() => handlePrint(true)} disabled={loading} className="flex-1">
                <Printer className="h-4 w-4 mr-1" />
                Print
              </Button>

              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline" className="flex-1">
                    <Eye className="h-4 w-4 mr-1" />
                    Recall
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Order Details - #{order.short_id}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Table</p>
                      <p className="font-semibold">{order.tables.code}</p>
                    </div>

                    {order.order_type === "inhouse" && (
                      <div>
                        <p className="text-sm text-muted-foreground">Guest Info</p>
                        <p>Room: {order.room_number}</p>
                        <p>Name: {order.guest_name}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Items</p>
                      {order.order_items.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between py-1">
                          <span>
                            {item.quantity}x {item.menu_item_name}
                            {item.item_notes && (
                              <span className="block text-xs text-muted-foreground italic">
                                Note: {item.item_notes}
                              </span>
                            )}
                          </span>
                          <span>{formatPrice(unitPrice(item) * item.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <Separator />

                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal</span>
                        <span>{formatPrice(order.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Tax (11%)</span>
                        <span>{formatPrice(order.tax)}</span>
                      </div>
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Service (5%)</span>
                        <span>{formatPrice(order.service)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t">
                        <span>Total</span>
                        <span className="text-primary">{formatPrice(order.total)}</span>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      <p>Print Count: {order.print_count}</p>
                      {order.last_printed_at && (
                        <p>
                          Last Printed:{" "}
                          {formatDistanceToNow(new Date(order.last_printed_at), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}

          {order.status === "CANCELLED" && (
            <Dialog>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="w-full">
                  <Eye className="h-4 w-4 mr-1" />
                  Recall
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Order Details - #{order.short_id}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Table</p>
                    <p className="font-semibold">{order.tables.code}</p>
                  </div>

                  {order.order_type === "inhouse" && (
                    <div>
                      <p className="text-sm text-muted-foreground">Guest Info</p>
                      <p>Room: {order.room_number}</p>
                      <p>Name: {order.guest_name}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-muted-foreground mb-2">Items</p>
                    {order.order_items.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between py-1">
                        <span>
                          {item.quantity}x {item.menu_item_name}
                          {item.item_notes && (
                            <span className="block text-xs text-muted-foreground italic">
                              Note: {item.item_notes}
                            </span>
                          )}
                        </span>
                        <span>{formatPrice(unitPrice(item) * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>{formatPrice(order.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Tax (11%)</span>
                      <span>{formatPrice(order.tax)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Service (5%)</span>
                      <span>{formatPrice(order.service)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg pt-2 border-t">
                      <span>Total</span>
                      <span className="text-primary">{formatPrice(order.total)}</span>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    <p>Print Count: {order.print_count}</p>
                    {order.last_printed_at && (
                      <p>
                        Last Printed:{" "}
                        {formatDistanceToNow(new Date(order.last_printed_at), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {order.print_count > 0 && (
          <p className="text-xs text-muted-foreground text-center">
            Printed {order.print_count} {order.print_count === 1 ? "time" : "times"}
          </p>
        )}
      </div>
    </Card>
  );
};
