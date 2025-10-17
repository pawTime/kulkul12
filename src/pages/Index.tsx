import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";
import { QrCode, LayoutDashboard, ChefHat } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <div className="max-w-4xl mx-auto p-6 pt-20">
        <div className="text-center mb-12">
          {/* GANTI ICON → LOGO IMG */}
          <div className="inline-flex items-center justify-center p-3 rounded-full mb-6
                          bg-primary/10 ring-1 ring-primary/20">
            {/* Jika file ada di /public, pakai path absolut mulai dari / */}
            <img
              src="/web-app-manifest-512x512-removebg-preview.png"
              alt="EWaiter POS"
              className="h-12 w-12 object-contain"
              loading="eager"
              decoding="async"
            />
          </div>

          <h1 className="text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
             EWaiter POS
            </span>
          </h1>
          <p className="text-xl text-muted-foreground mb-2">
            Kul kul Restaurant & Bar
          </p>
          <p className="text-muted-foreground">
            Independent POS System for DKPH
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <Card className="p-8 hover:shadow-xl transition-all cursor-pointer border-2 hover:border-primary group"
                onClick={() => navigate("/order?table=T01")}>
            <div className="text-center space-y-4">
              <div className="p-4 bg-primary/10 rounded-full inline-block group-hover:scale-110 transition-transform">
                <QrCode className="h-12 w-12 text-primary" />
              </div>
              <h2 className="text-2xl font-bold">Guest Ordering</h2>
              <p className="text-muted-foreground">
                Scan QR code to place your order
              </p>
              <Button className="w-full btn-primary mt-4">
                Demo Order (Table 01)
              </Button>
            </div>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all cursor-pointer border-2 hover:border-secondary group"
                onClick={() => navigate("/dashboard")}>
            <div className="text-center space-y-4">
              <div className="p-4 bg-secondary/10 rounded-full inline-block group-hover:scale-110 transition-transform">
                <LayoutDashboard className="h-12 w-12 text-secondary" />
              </div>
              <h2 className="text-2xl font-bold">Kasir Dashboard</h2>
              <p className="text-muted-foreground">
                Manage orders, print receipts, track status
              </p>
              <Button className="w-full btn-secondary mt-4">
                Open Dashboard
              </Button>
            </div>
          </Card>
        </div>

        <div className="mt-16 text-center">
          <Card className="p-6 bg-muted/50 border-dashed max-w-2xl mx-auto">
            <h3 className="font-semibold mb-3">Key Features</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-medium text-primary">QR Ordering</p>
                <p className="text-muted-foreground">No login required</p>
              </div>
              <div>
                <p className="font-medium text-secondary">Real-time Updates</p>
                <p className="text-muted-foreground">Live order tracking</p>
              </div>
              <div>
                <p className="font-medium text-accent">Auto-Print</p>
                <p className="text-muted-foreground">Receipt automation</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
