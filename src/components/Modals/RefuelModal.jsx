import { useState } from "react";
const RefuelModal = ({ isOpen, onClose, selectedVehicle, onConfirm }) => {
  const [refuelAmount, setRefuelAmount] = useState("");

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirm(refuelAmount);
    setRefuelAmount("");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Refuel Vehicle</h2>
        {selectedVehicle && (
          <>
            <p className="mb-2">Vehicle: {selectedVehicle.id}</p>
            <p className="mb-4">
              Current Fuel: {selectedVehicle.currentFuel} /{" "}
              {selectedVehicle.fuelCapacity} L
            </p>
          </>
        )}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fuel Amount (L)
          </label>
          <input
            type="number"
            className="w-full p-2 border border-gray-300 rounded-md"
            value={refuelAmount}
            onChange={(e) => setRefuelAmount(e.target.value)}
            min="1"
            max={
              selectedVehicle
                ? selectedVehicle.fuelCapacity - selectedVehicle.currentFuel
                : 0
            }
          />
        </div>
        <div className="flex justify-end space-x-3">
          <button
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            onClick={handleConfirm}
          >
            Confirm Refuel
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefuelModal;