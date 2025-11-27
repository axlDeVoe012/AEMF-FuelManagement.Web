import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { ArrowLeft } from "lucide-react";

// Helper functions for notifications
const handleSuccess = (msg) => toast.success(msg);
const handleError = (msg) => toast.error(msg);

const AddTankForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    location: "",
    tankType: "",
    fuelType: "",
    capacity: "",
    dailyConsumption: "",
    serialNumber: "",
  });
  const [unlinkedTransponders, setUnlinkedTransponders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingTransponders, setLoadingTransponders] = useState(true);

  useEffect(() => {
    fetchUnlinkedTransponders();
  }, []);

  const fetchUnlinkedTransponders = async () => {
    try {
      const response = await axios.get(
        `https://localhost:7096/api/Transponder/Get-UnlinkedTransponder`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setUnlinkedTransponders(response.data.result || []);
      } else {
        console.warn(response.data.message || "Failed to fetch transponders");
      }
    } catch (err) {
      console.error(err);
      handleError("Failed to connect to server");
    } finally {
      setLoadingTransponders(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let updatedFormData = { ...formData };

    updatedFormData[name] = value;

    // Auto-select fuelType based on tankType
    if (name === "tankType") {
      const fuelTypeMapping = {
        "STATIONARY PETROL": "Petrol",
        "STATIONARY DIESEL": "Diesel",
        "TRAILER PETROL": "Petrol",
        "TRAILER DIESEL": "Diesel",
      };
      updatedFormData.fuelType = fuelTypeMapping[value] || "";
    }

    setFormData(updatedFormData);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.serialNumber) {
      handleError("Please select a transponder");
      return;
    }
    setLoading(true);

    // FIX 1: Create a flat payload with explicit Number conversion
    // The server expects numbers for capacity/consumption, not strings
    const payload = {
      ...formData,
      capacity: Number(formData.capacity),
      dailyConsumption: Number(formData.dailyConsumption),
    };

    try {
      // FIX 2: Send 'payload' instead of 'formData'
      const response = await axios.post(
        `https://localhost:7096/api/Tank/createTank?serialNumber=${formData.serialNumber}`,
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        handleSuccess(response.data.message);
        navigate("/tanks");
      } else {
        // Handle backend validation errors gracefully
        const errorMsg = response.data.errors
          ? JSON.stringify(response.data.errors)
          : response.data.message || "Failed to create tank";
        handleError(errorMsg);
      }
    } catch (err) {
      handleError("Failed to connect to server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const tankTypes = [
    "STATIONARY PETROL",
    "STATIONARY DIESEL",
    "TRAILER PETROL",
    "TRAILER DIESEL",
  ];
  const fuelTypes = ["Diesel", "Petrol", "Kerosene", "LPG"];

  if (loadingTransponders) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading transponders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-gray-100">
      <Toaster />
      <div className="flex-1 w-full px-4 py-8 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Tanks
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter tank location"
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                required
              />
            </div>

            {/* Tank Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Tank Type
              </label>
              <select
                name="tankType"
                value={formData.tankType}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
                required
              >
                <option value="">Select Tank Type</option>
                {tankTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Fuel Type
              </label>
              <select
                name="fuelType"
                value={formData.fuelType}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
                required
              >
                <option value="">Select Fuel Type</option>
                {fuelTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Capacity (Liters)
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Enter capacity in liters"
                min="0"
                step="any"
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                required
              />
            </div>

            {/* Daily Consumption */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Daily Consumption (Liters)
              </label>
              <input
                type="number"
                name="dailyConsumption"
                value={formData.dailyConsumption}
                onChange={handleChange}
                placeholder="Enter daily consumption in liters"
                min="0"
                step="any"
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                required
              />
            </div>

            {/* Transponder Serial Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 font-poppins">
                Link Transponder
              </label>
              <select
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
                required
              >
                <option value="">Select Unlinked Transponder</option>
                {unlinkedTransponders.map((transponder) => (
                  <option
                    key={transponder.serialNumber}
                    value={transponder.serialNumber}
                  >
                    {transponder.serialNumber} ({transponder.sensorType})
                  </option>
                ))}
              </select>
              {unlinkedTransponders.length === 0 && (
                <p className="text-sm text-red-500 mt-1">
                  No unlinked transponders available.
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate("/tanks")}
                className="flex-1 px-6 py-3 rounded-lg bg-gray-500 text-white hover:bg-gray-600 transition-all font-poppins"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 rounded-lg bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white hover:shadow-lg hover:scale-105 active:scale-100 disabled:opacity-50 transition-all font-poppins"
              >
                {loading ? "Creating..." : "Create Tank"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddTankForm;
