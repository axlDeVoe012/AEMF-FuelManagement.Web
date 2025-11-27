import { useState, useEffect } from "react";
import {
  stationaryTanks,
  trailerTanks,
  fleetVehicles,
  fuelTransactions,
  anomalyAlerts,
  fleetUsers,
} from "../data/mockData";

const useSimulatedData = () => {
  const [simulatedData, setSimulatedData] = useState({
    tanks: [...stationaryTanks, ...trailerTanks],
    vehicles: fleetVehicles,
    transactions: fuelTransactions,
    alerts: anomalyAlerts,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setSimulatedData((prev) => {
        const updatedVehicles = prev.vehicles.map((vehicle) => {
          const consumptionRate =
            vehicle.status === "Active"
              ? vehicle.avgConsumption / 24 / 60
              : vehicle.status === "Idle"
              ? vehicle.avgConsumption / 24 / 60 / 10
              : 0;

          const newFuelLevel = Math.max(
            0,
            vehicle.currentFuel - consumptionRate
          );

          return {
            ...vehicle,
            currentFuel: newFuelLevel,
            odometer:
              vehicle.status === "Active"
                ? vehicle.odometer + consumptionRate * 2
                : vehicle.odometer,
          };
        });

        return {
          ...prev,
          vehicles: updatedVehicles,
        };
      });
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  return { simulatedData, setSimulatedData };
};

export default useSimulatedData;
