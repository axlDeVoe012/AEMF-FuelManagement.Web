import { getStatusColor, getFuelTypeColor } from "../Common/helpers";
import { Truck, MapPin, Gauge, Zap, Fingerprint, Droplets } from "lucide-react";

const VehicleCard = ({ vehicle, onClick, showDetails }) => {
  // Use the live percentage if available, otherwise fallback
  const percentage =
    vehicle.fuelPercent !== undefined
      ? vehicle.fuelPercent
      : (vehicle.currentFuel / vehicle.fuelCapacity) * 100;

  // Dynamic Color for Fuel
  const barColor =
    percentage > 30 ? "#22C55E" : percentage > 15 ? "#F59E0B" : "#EC3D24";

  // Check Ignition Status (handles boolean or string "on"/"off")
  const isIgnitionOn =
    vehicle.ignitionStatus === true ||
    String(vehicle.ignitionStatus).toLowerCase() === "on";

  return (
    <div
      className={`bg-white p-4 rounded-xl border hover:shadow-md transition-all ${
        showDetails ? "border-blue-300 ring-1 ring-blue-100" : "border-gray-200"
      } cursor-pointer`}
      onClick={() => onClick(vehicle)}
    >
      {/* Header Section */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          {/* Icon Container with Ignition Status Indicator */}
          <div className="relative">
            <div className="p-2 bg-indigo-50 rounded-lg border border-indigo-100">
              <Truck className="h-6 w-6 text-indigo-600" />
            </div>
            {/* Ignition Dot */}
            <div
              className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
                isIgnitionOn ? "bg-green-500" : "bg-gray-400"
              }`}
              title={`Ignition: ${isIgnitionOn ? "ON" : "OFF"}`}
            />
          </div>

          <div>
            <h3 className="font-semibold text-gray-800 leading-tight">
              {vehicle.vehicleName}
            </h3>

            {/* VIN Display */}
            <div className="flex items-center gap-1 mt-0.5 text-gray-400">
              <Fingerprint size={12} />
              <p className="text-xs font-mono tracking-tight">
                {vehicle.vin || "N/A"}
              </p>
            </div>
          </div>
        </div>

        {/* Status Badges */}
        <div className="flex flex-col items-end gap-1">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide text-white shadow-sm"
            style={{ backgroundColor: getStatusColor(vehicle.status) }}
          >
            {vehicle.status}
          </span>
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-medium text-white"
            style={{ backgroundColor: getFuelTypeColor(vehicle.type) }}
          >
            {vehicle.type}
          </span>
        </div>
      </div>

      {/* Route Display (Always Visible) */}
      <div className="flex items-start gap-2 mb-3 bg-gray-50 p-2 rounded-md">
        <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-gray-600 line-clamp-1" title={vehicle.route}>
          <span className="font-semibold text-gray-500">Route:</span>{" "}
          {vehicle.route || "No active route"}
        </p>
      </div>

      {/* Fuel Progress Section */}
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-600 font-mono text-xs flex items-center gap-1">
            Fuel: {Number(vehicle.currentFuel).toFixed(2)} /{" "}
            {vehicle.fuelCapacity} L
          </span>
          <span className="font-bold text-gray-700 text-xs">
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden border border-gray-100">
          <div
            className="h-full rounded-full transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(0,0,0,0.1)]"
            style={{
              width: `${percentage}%`,
              backgroundColor: barColor,
            }}
          />
        </div>
      </div>

      {/* Detailed Stats Grid */}
      {showDetails && (
        <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2">
          {/* Odometer */}
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase font-semibold flex items-center gap-1">
              <Gauge size={10} /> Odometer
            </span>
            <span className="text-sm font-mono text-gray-700 font-medium">
              {Number(vehicle.odometerReading || 0).toFixed(1)} km
            </span>
          </div>

          {/* Consumption */}
          <div className="flex flex-col">
            <span className="text-[10px] text-gray-400 uppercase font-semibold flex items-center gap-1">
              <Droplets size={10} /> Avg. Cons.
            </span>
            <span className="text-sm font-mono text-gray-700 font-medium">
              {vehicle.averageConsumption || 0} L/100km
            </span>
          </div>

          {/* Ignition Text Status */}
          <div className="col-span-2 mt-1 flex items-center gap-1 text-xs text-gray-500">
            <Zap
              size={12}
              className={
                isIgnitionOn
                  ? "fill-yellow-400 text-yellow-500"
                  : "text-gray-400"
              }
            />
            <span>Ignition: </span>
            <span
              className={`font-medium ${
                isIgnitionOn ? "text-green-600" : "text-gray-500"
              }`}
            >
              {isIgnitionOn ? "Engine Running" : "Off"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleCard;
