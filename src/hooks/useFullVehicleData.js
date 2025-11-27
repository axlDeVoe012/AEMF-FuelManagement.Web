import { useState, useEffect } from "react";
import api from "../api/axios";

export default function useFullVehicleData(assignments) {
  const [fullVehicleData, setFullVehicleData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchFullVehicleDetails = async () => {
      if (!assignments || assignments.length === 0) {
        setFullVehicleData({});
        return;
      }

      setLoading(true);
      try {
        const vehiclePromises = assignments.map(async (assignment) => {
          try {
            const response = await api.get(
              `/Vehicle/get-Vehicle?vin=${assignment.vin}`,
              {
                withCredentials: true,
                validateStatus: () => true,
              }
            );
            if (response.data.status) {
              return { vin: assignment.vin, vehicle: response.data.vehicle };
            }
          } catch (error) {
            console.error(`Error fetching vehicle ${assignment.vin}:`, error);
          }
          return null;
        });

        const vehicleResults = await Promise.all(vehiclePromises);
        const vehicleMap = {};
        vehicleResults.forEach((result) => {
          if (result) {
            vehicleMap[result.vin] = result.vehicle;
          }
        });
        setFullVehicleData(vehicleMap);
      } catch (error) {
        console.error("Error fetching full vehicle data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFullVehicleDetails();
  }, [assignments]);

  return { fullVehicleData, loading };
}
