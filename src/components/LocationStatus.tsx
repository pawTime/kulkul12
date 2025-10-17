import { AlertCircle, MapPin, XCircle, CheckCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { GeoStatus } from "@/hooks/useGeoGuard";

interface LocationStatusProps {
  status: GeoStatus;
  distance: number | null;
  inArea: boolean;
}

export function LocationStatus({ status, distance, inArea }: LocationStatusProps) {
  if (status === "checking") {
    return (
      <Alert className="border-warning bg-warning/10">
        <MapPin className="h-4 w-4 text-warning" />
        <AlertTitle>Checking location...</AlertTitle>
        <AlertDescription>Please allow location access to place orders.</AlertDescription>
      </Alert>
    );
  }

  if (status === "denied") {
    return (
      <Alert variant="destructive">
        <XCircle className="h-4 w-4" />
        <AlertTitle>Location Required</AlertTitle>
        <AlertDescription>
          Please enable location access in your browser settings to place orders.
        </AlertDescription>
      </Alert>
    );
  }

  if (status === "out-of-area") {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Out of Area ({distance}m away)</AlertTitle>
        <AlertDescription>
          You must be within 300 meters of the venue to place orders. You are currently{" "}
          {distance} meters away.
        </AlertDescription>
      </Alert>
    );
  }

  if (status === "allowed" && inArea) {
    return (
      <Badge className="bg-success text-success-foreground flex items-center gap-2 px-3 py-2">
        <CheckCircle className="h-4 w-4" />
        Location verified. You can place orders.
      </Badge>
    );
  }

  return null;
}
