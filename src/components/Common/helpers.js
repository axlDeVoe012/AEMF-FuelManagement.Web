export const calculateTankPercentage = (tank) => {
  const currentLevel = tank.currentLevel ?? tank.fuelLevel ?? 0;
  const capacity = tank.capacity;

  if (!capacity || capacity === 0) {
    return 0;
  }
  return (currentLevel / capacity) * 100;
};

export const calculateVehicleFuelPercentage = (vehicle) =>
  (vehicle.currentFuel / vehicle.fuelCapacity) * 100;

export const getStatusColor = (status) => {
  switch (status) {
    case "Active":
      return "#22C55E";
    case "Idle":
      return "#6B7280";
    case "Maintenance":
      return "#EC3D24";
    default:
      return "#000";
  }
};

export const getFuelTypeColor = (type) => {
  switch (type) {
    case "Diesel":
      return "#3B82F6";
    case "Petrol":
      return "#F59E0B";
    default:
      return "#6B7280";
  }
};

export const getSeverityColor = (severity) => {
  switch (severity) {
    case "high":
      return "#EC3D24";
    case "medium":
      return "#F59E0B";
    case "low":
      return "#3B82F6";
    default:
      return "#6B7280";
  }
};

export const getAnomalyTypeText = (type) => {
  switch (type) {
    case "theft":
      return "Theft Detected";
    case "unusual_consumption":
      return "Unusual Consumption";
    case "leak":
      return "Possible Leak";
    default:
      return "Anomaly Detected";
  }
};
