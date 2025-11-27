import { useState, useEffect } from "react";
import api from "../api/axios";

export const useRefuelHistory = () => {
  const [refuels, setRefuels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRefuels = async () => {
      try {
        setLoading(true);
        const email = sessionStorage.getItem("email");
        if (!email) {
          setError("No user email found in session.");
          setLoading(false);
          return;
        }

        const response = await api.get(
          `https://localhost:7096/api/RefuelReport/getAll-report-forUserByEmail?email=${encodeURIComponent(
            email
          )}`,
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );

        if (response.status === 200 && Array.isArray(response.data)) {
          // Map the API response to match the expected structure
          const mappedRefuels = response.data.slice(0, 3).map((refuel) => {
            let timestamp = "N/A";
            if (refuel.refuelDate) {
              try {
                timestamp = new Date(refuel.refuelDate).toLocaleString();
              } catch (dateError) {
                console.warn(
                  "Invalid date format for refuelDate:",
                  refuel.refuelDate
                );
                timestamp = "Invalid Date";
              }
            }
            return {
              title: refuel.tankID || "Unknown Tank",
              vehicle: refuel.driverFullName || "N/A",
              main: `${refuel.refuelAmount}L` || "N/A",
              timestamp,
              earnings: refuel.fuelType || "N/A",
            };
          });
          setRefuels(mappedRefuels);
        } else {
          setError(
            response.data?.message ||
              `Failed to fetch refuels. Status: ${response.status}`
          );
        }
      } catch (err) {
        console.error("Error fetching refuels:", err);
        setError("Unable to connect to server. Please check your connection.");
      } finally {
        setLoading(false);
      }
    };

    fetchRefuels();
  }, []);

  return { refuels, loading, error };
};
