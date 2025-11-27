import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import api from "../api/axios";

const API_BASE_URL = "https://localhost:7096";

export default function useVehiclesLive() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const connectionRef = useRef(null);

  // Function to fetch vehicles
  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await api.get("/Vehicle/get-All-Vehicle", {
        withCredentials: true,
      });
      if (res.data.status) setVehicles(res.data.vehicles || []);
    } catch (err) {
      console.error("Error fetching vehicles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${API_BASE_URL}/vehicleHub`, { withCredentials: true })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connectionRef.current = connection;

    // === Event handlers ===
    const handleVehicleCreated = ({ vehicle }) => {
      setVehicles((prev) => [...prev, vehicle]);
    };

    const handleVehicleUpdated = async ({ vehicle }) => {
      // If isAssigned is not included in the update, fetch the full vehicle data
      if (vehicle.isAssigned === undefined) {
        try {
          const res = await api.get(`/Vehicle/get-Vehicle-By-Vin`, {
            params: { vin: vehicle.vin },
            withCredentials: true,
          });
          if (res.data.status) {
            vehicle = res.data.vehicle;
          }
        } catch (err) {
          console.error("Error fetching updated vehicle:", err);
        }
      }
      setVehicles((prev) =>
        prev.map((v) => (v.vin === vehicle.vin ? vehicle : v))
      );
    };

    const handleVehicleDeleted = ({ vin }) => {
      setVehicles((prev) => prev.filter((v) => v.vin !== vin));
    };

    // === Attach event handlers ===
    connection.on("VehicleCreated", handleVehicleCreated);
    connection.on("VehicleUpdated", handleVehicleUpdated);
    connection.on("VehicleDeleted", handleVehicleDeleted);

    // === Lifecycle ===
    const startConnection = async () => {
      try {
        await connection.start();
        console.info("✅ SignalR connected:", connection.connectionId);
      } catch (err) {
        console.error("❌ SignalR connection failed, retrying in 5s...", err);
        setTimeout(startConnection, 5000);
      }
    };

    connection.onreconnected(() => {
      console.info("🔄 SignalR reconnected. Refreshing data...");
      fetchVehicles(); // refetch latest vehicles on reconnect
    });

    connection.onclose(() => {
      console.warn("⚠️ SignalR disconnected");
    });

    startConnection();

    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop();
      }
    };
  }, []);

  return { vehicles, loading };
}
