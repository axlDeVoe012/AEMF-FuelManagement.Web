import { useEffect, useState } from "react";

const API_BASE_URL = "https://localhost:7096";

export default function useAlerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAlerts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/alerts/get-all`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status) {
          setAlerts(data.alerts || []);
        } else {
          setError(data.message || "Failed to fetch alerts");
        }
      } else {
        // Handle non-200 responses gracefully
        setAlerts([]);
        setError(null); // No error, just no alerts
      }
    } catch (err) {
      console.error("Fetch alerts error:", err);
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    // Poll for updates every 30 seconds
    const interval = setInterval(fetchAlerts, 30000);

    return () => clearInterval(interval);
  }, []);

  const dismissAlert = (id) => {
    setAlerts((prev) => prev.filter((alert) => alert.id !== id));
  };

  return { alerts, loading, error, dismissAlert, refetch: fetchAlerts };
}
