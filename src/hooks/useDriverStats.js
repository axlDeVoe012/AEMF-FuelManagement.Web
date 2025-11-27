import { useState, useEffect } from "react";
import api from "../api/axios";

export function useDriverStats() {
  const [stats, setStats] = useState({
    trips: "0",
    earnings: "0.00",
    rating: "0.0",
    onlineHours: "0.0",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDriverStats = async () => {
      try {
        setLoading(true);
        const response = await api.get("/api/driver/stats", {
          withCredentials: true,
          validateStatus: () => true,
        });

        if (response.status === 200 && response.data) {
          setStats({
            trips: response.data.trips?.toString() || "0",
            earnings: response.data.earnings?.toString() || "0.00",
            rating: response.data.rating?.toString() || "0.0",
            onlineHours: response.data.onlineHours?.toString() || "0.0",
          });
        } else {
          console.error(
            "Failed to fetch driver stats:",
            response.data?.message
          );
          // Keep default values
        }
      } catch (err) {
        console.error("Error fetching driver stats:", err);
        setError(err);
        // Keep default values
      } finally {
        setLoading(false);
      }
    };

    fetchDriverStats();
  }, []);

  return { stats, loading, error };
}
