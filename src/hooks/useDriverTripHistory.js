import { useState, useEffect } from "react";
import api from "../api/axios";

export function useDriverTripHistory(email) {
  const [tripHistory, setTripHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!email) return;
    fetchTrips();
  }, [email]);

  const fetchTrips = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/Trips/driver-history", {
        email: email,
      });

      // Transform API response to match expected format
      const transformedTrips = response.data.map((trip) => ({
        tripId: `TRIP-${trip.id}`,
        pickedupLocation: `Vehicle: ${trip.vehicleName} (${trip.vehicleId})`,
        dropoffLocation: `Distance: ${trip.distanceKm} km`,
        tripStartDate: new Date(trip.startTime).toLocaleString(),
        tripEndDate: new Date(trip.endTime).toLocaleString(),
        assignedBy: "System",
        tripStatus: "Completed",
        trip: `Trip ${trip.id}`,
        vehicleId: trip.vehicleId,
        vehicleName: trip.vehicleName,
        distanceKm: trip.distanceKm,
        fuelUsedPercent: trip.fuelUsedPercent,
        averageSpeed: trip.averageSpeed,
        durationMinutes: trip.durationMinutes,
      }));

      setTripHistory(transformedTrips);
    } catch (err) {
      console.error("Error fetching trip history:", err);
      setError("Failed to load trip history. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return { tripHistory, loading, error, refetch: fetchTrips };
}
