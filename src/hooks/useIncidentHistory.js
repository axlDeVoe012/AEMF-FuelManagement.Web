import { useState, useEffect } from "react";
import api from "../api/axios";

export const useIncidentHistory = () => {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchIncidents = async () => {
      try {
        setLoading(true);
        const email = sessionStorage.getItem("email");
        if (!email) {
          setError("No user email found in session.");
          setLoading(false);
          return;
        }

        const response = await api.get(
          `https://localhost:7096/api/ReportIncident/GetIncidentByEmail?email=${encodeURIComponent(
            email
          )}`,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );

        if (response.status === 200 && Array.isArray(response.data)) {
          // Map the API response to match the expected structure
          const mappedIncidents = response.data.map((incident) => {
            let timestamp = "N/A";
            if (incident.createdAt) {
              try {
                timestamp = new Date(incident.createdAt).toLocaleString();
              } catch (dateError) {
                console.warn(
                  "Invalid date format for createdAt:",
                  incident.createdAt
                );
                timestamp = "Invalid Date";
              }
            }
            return {
              title: incident.title || "Untitled",
              vehicle: incident.driverName || "N/A",
              main: incident.severity || "Unknown",
              timestamp,
              location: incident.location || "N/A",
            };
          });
          setIncidents(mappedIncidents);
        } else {
          setError(
            response.data?.message ||
              `Failed to fetch incidents. Status: ${response.status}`
          );
        }
      } catch (err) {
        console.error("Error fetching incidents:", err);
        setError("Unable to connect to server. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchIncidents();
  }, []);

  return { incidents, loading, error };
};
