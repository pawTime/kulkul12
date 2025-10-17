import { useState, useEffect, useRef } from "react";
import { distanceInMeters } from "@/utils/distance";

export type GeoStatus = "checking" | "allowed" | "denied" | "out-of-area";

interface GeoGuardResult {
  inArea: boolean;
  distance: number | null;
  status: GeoStatus;
  error: string | null;
}

export function useGeoGuard(
  center: { lat: number; lng: number },
  radiusM: number = 300
): GeoGuardResult {
  const [result, setResult] = useState<GeoGuardResult>({
    inArea: false,
    distance: null,
    status: "checking",
    error: null,
  });

  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      setResult({
        inArea: false,
        distance: null,
        status: "denied",
        error: "Geolocation not supported",
      });
      return;
    }

    const handlePosition = (position: GeolocationPosition) => {
      const userLocation = {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };

      const distance = distanceInMeters(center, userLocation);
      const inArea = distance <= radiusM;

      setResult({
        inArea,
        distance: Math.round(distance),
        status: inArea ? "allowed" : "out-of-area",
        error: null,
      });
    };

    const handleError = (error: GeolocationPositionError) => {
      setResult({
        inArea: false,
        distance: null,
        status: "denied",
        error: error.message,
      });
    };

    // Initial position check
    navigator.geolocation.getCurrentPosition(handlePosition, handleError, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });

    // Watch position for updates
    watchIdRef.current = navigator.geolocation.watchPosition(
      handlePosition,
      handleError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [center.lat, center.lng, radiusM]);

  return result;
}
