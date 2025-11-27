import { FuelIcon } from "lucide-react";
import {
  calculateTankPercentage,
  calculateVehicleFuelPercentage,
  getStatusColor,
} from "../Common/helpers";

const SelectionDetails = ({
  selectedTank,
  selectedVehicle,
  onClose,
  onRefuel,
}) => {
  if (!selectedTank && !selectedVehicle) return null;

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-xl shadow-lg p-4 w-full max-w-md z-40">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">
          {selectedTank
            ? `Tank Details: ${selectedTank.id}`
            : `Vehicle Details: ${selectedVehicle.id}`}
        </h2>
        <button
          className="text-gray-500 hover:text-gray-700"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      {selectedTank && (
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Type:</span>
            <span className="font-medium">{selectedTank.type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Location:</span>
            <span className="font-medium">{selectedTank.location}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Capacity:</span>
            <span className="font-medium">
              {selectedTank.capacity.toLocaleString()} L
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Current Level:</span>
            <span className="font-medium">
              {selectedTank.currentLevel.toLocaleString()} L
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Percentage:</span>
            <span className="font-medium">
              {calculateTankPercentage(selectedTank).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Avg. Consumption:</span>
            <span className="font-medium">
              {selectedTank.avgConsumption.toLocaleString()} L/day
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Last Refill:</span>
            <span className="font-medium">{selectedTank.lastRefill}</span>
          </div>
          <div className="pt-3 border-t border-gray-200">
            <h3 className="font-medium text-gray-700 mb-2">
              Estimated Remaining:
            </h3>
            <p className="text-sm text-gray-600">
              {Math.floor(
                selectedTank.currentLevel / selectedTank.avgConsumption
              )}{" "}
              days based on current consumption rate
            </p>
          </div>
        </div>
      )}

      {selectedVehicle && (
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-600">Class:</span>
            <span className="font-medium">{selectedVehicle.class}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Fuel Type:</span>
            <span className="font-medium">{selectedVehicle.type}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Status:</span>
            <span
              className="font-medium"
              style={{ color: getStatusColor(selectedVehicle.status) }}
            >
              {selectedVehicle.status}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Fuel:</span>
            <span className="font-medium">
              {selectedVehicle.currentFuel} / {selectedVehicle.fuelCapacity} L
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Percentage:</span>
            <span className="font-medium">
              {calculateVehicleFuelPercentage(selectedVehicle).toFixed(1)}%
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Avg. Consumption:</span>
            <span className="font-medium">
              {selectedVehicle.avgConsumption} L/day
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Last Refuel:</span>
            <span className="font-medium">
              {selectedVehicle.lastRefuel}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Odometer:</span>
            <span className="font-medium">
              {selectedVehicle.odometer.toLocaleString()} km
            </span>
          </div>
          <div className="pt-3 border-t border-gray-200 flex justify-center">
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
              onClick={onRefuel}
            >
              <FuelIcon size={16} className="mr-2" />
              Refuel Vehicle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SelectionDetails;