import { useEffect, useRef, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MapPin, CheckCircle2, XCircle } from "lucide-react";

type Status = "checking" | "allowed" | "out-of-area" | "denied";

interface LocationRestrictionProps {
  onLocationChange: (allowed: boolean) => void;
  className?: string;
  /** Pusat geofence (WAJIB) */
  center: { lat: number; lng: number };
  /** Radius maksimum (meter). Default 300 m */
  radiusM?: number;
}

/** ---- Utils ---- */
function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371000; // meters
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;

  const sinDlat = Math.sin(dLat / 2);
  const sinDlng = Math.sin(dLng / 2);
  const h =
    sinDlat * sinDlat +
    Math.cos(la1) * Math.cos(la2) * sinDlng * sinDlng;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return R * c;
}

function formatMeters(m: number) {
  if (!Number.isFinite(m)) return "-";
  if (m < 1000) return `${Math.round(m)} m`;
  return `${(m / 1000).toFixed(2)} km`;
}

export const LocationRestriction = ({
  onLocationChange,
  className,
  center,
  radiusM = 300,
}: LocationRestrictionProps) => {
  const [status, setStatus] = useState<Status>("checking");
  const [distance, setDistance] = useState<number | null>(null);
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setStatus("denied");
      onLocationChange(false);
      return;
    }

    setStatus("checking");

    const handlePosition = (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      const d = haversineMeters({ lat: latitude, lng: longitude }, center);
      setDistance(d);
      const ok = d <= radiusM;
      setStatus(ok ? "allowed" : "out-of-area");
      onLocationChange(ok);
    };

    const handleError = (err: GeolocationPositionError) => {
      console.error("Geolocation error:", err);
      setStatus("denied");
      onLocationChange(false);
    };

    // posisi awal
    navigator.geolocation.getCurrentPosition(handlePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    // pantau perubahan posisi
    watchId.current = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );

    return () => {
      if (watchId.current != null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, [center.lat, center.lng, radiusM, onLocationChange]);

  // === UI ===
  if (status === "checking") {
    return (
      <Alert className={className}>
        <MapPin className="h-4 w-4" />
        <AlertDescription>Verifying location…</AlertDescription>
      </Alert>
    );
  }

  if (status === "allowed") {
    return (
      <Alert className={`border-success/50 bg-success/10 ${className ?? ""}`}>
        <CheckCircle2 className="h-4 w-4 text-success" />
        <AlertDescription className="text-black">
          Location verified. You can place orders.
          {Number.isFinite(distance ?? NaN) && <> (≈ {formatMeters(distance!)})</>}
        </AlertDescription>
      </Alert>
    );
  }

  if (status === "out-of-area") {
    return (
      <Alert variant="destructive" className={className}>
        <XCircle className="h-4 w-4" />
        <AlertDescription>
          Kamu berada di luar area {formatMeters(radiusM)} dari lokasi restoran
          (jarakmu ≈ {formatMeters(distance ?? NaN)}). Silakan mendekat ke area.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert variant="destructive" className={className}>
      <XCircle className="h-4 w-4" />
      <AlertDescription>
        Perlu izin lokasi (HTTPS / secure context). Izinkan akses lokasi untuk memesan.
      </AlertDescription>
    </Alert>
  );
};
