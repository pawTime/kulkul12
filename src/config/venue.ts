// Venue location configuration
export const VENUE_CONFIG = {
  lat: parseFloat(import.meta.env.VITE_VENUE_LAT || "-8.6500"), // Default: Bali coordinates
  lng: parseFloat(import.meta.env.VITE_VENUE_LNG || "115.2167"),
  radiusMeters: 300,
};
