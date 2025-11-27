import { useState, useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";
import api from "../api/axios";

const API_BASE_URL = "https://localhost:7096";

// This hook manages the SignalR connection and provides the latest telemetry data
export const useTelemetry = (hubPath) => {
  const [telemetryData, setTelemetryData] = useState(null);
  const [telemetryConnection, setTelemetryConnection] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState("Disconnected");
  const connectionRef = useRef(null);

  useEffect(() => {
    // Construct the full absolute URL for the hub
    const hubUrl = `${API_BASE_URL}${hubPath}`;

    // 1. Create the connection
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        // Send cookies with the connection request
        withCredentials: true,
      })
      .withAutomaticReconnect()
      .build();

    setTelemetryConnection(connection);
    connectionRef.current = connection;

    // --- Define connection event handlers ---
    connection.onreconnecting((error) => {
      console.warn("SignalR connection lost, reconnecting...", error);
      setConnectionStatus("Reconnecting...");
    });

    connection.onreconnected((connectionId) => {
      console.log("SignalR reconnected with ID:", connectionId);
      setConnectionStatus("Telemetry hub Connected");
    });

    connection.onclose((error) => {
      console.error("SignalR connection closed.", error);
      setConnectionStatus("Disconnected");
    });

    // --- This is our main data listener ---
    connection.on("ReceiveTelemetry", (data) => {
      setTelemetryData(data);
    });

    // --- Start the connection ---
    const startConnection = async () => {
      try {
        await connection.start();
        console.log("SignalR connected successfully.");
        setConnectionStatus("Connected");
      } catch (err) {
        console.error("SignalR connection failed:", err);
        setConnectionStatus("Connection Failed");
      }
    };

    startConnection();

    // --- Cleanup on unmount ---
    return () => {
      if (connectionRef.current) {
        connectionRef.current
          .stop()
          .then(() => console.log("SignalR connection stopped."));
      }
    };
  }, [hubPath]); // Re-run if hubPath changes

  return { telemetryData, connectionStatus, telemetryConnection };
};

// This function is separate from the hook and is used for the initial data load
export const fetchInitialVehicles = async () => {
  try {
    // Construct the full absolute URL for the API
    const response = await api.get(`/Vehicle/get-All-Vehicle`, {
      withCredentials: true,
      validateStatus: () => true,
    });

    if (!response.ok) {
      throw new Error(
        `Failed to fetch vehicles: ${response.status} ${response.statusText}`
      );
    }

    const result = await response.json();

    if (result.status && result.vehicles) {
      return { success: true, data: result.vehicles };
    } else {
      throw new Error(result.message || "Invalid data format from API");
    }
  } catch (err) {
    console.error("Error fetching initial vehicle state:", err);

    if (err.message.includes("Unexpected token")) {
      return {
        success: false,
        error:
          "Failed to read server response. This is not valid JSON. (This is the 'doctype' error)",
      };
    }
    return { success: false, error: err.message };
  }
};
