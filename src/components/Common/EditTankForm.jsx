import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axios";
import { handleError, handleSuccess, handleEdit } from "./SwalAlert";
import { ArrowLeft } from "lucide-react";

const EditTankForm = () => {
  const navigate = useNavigate();
  const { tankId } = useParams();
  const [formData, setFormData] = useState({
    location: "",
    tankType: "",
    fuelType: "",
    capacity: "",
    dailyConsumption: "",
  });
  const [loading, setLoading] = useState(false);
  const [loadingTank, setLoadingTank] = useState(true);

  useEffect(() => {
    fetchTank();
  }, [tankId]);

  const fetchTank = async () => {
    try {
      const response = await api.get(
        `https://localhost:7096/api/Tank/GetTankBy?tankId=${tankId}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        const tank = response.data.result;
        setFormData({
          location: tank.location || "",
          tankType: tank.tankType || "",
          fuelType: tank.fuelType || "",
          capacity: tank.capacity || "",
          dailyConsumption: tank.dailyConsumption || "",
        });
      } else {
        handleError(response.data.message || "Failed to fetch tank");
        navigate("/tanks");
      }
    } catch (err) {
      handleError("Failed to connect to server");
      console.error(err);
      navigate("/tanks");
    } finally {
      setLoadingTank(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await handleEdit();
    if (!result.isConfirmed) return;

    setLoading(true);
    try {
      const response = await api.put(
        `https://localhost:7096/api/Tank/update?tankId=${tankId}`,
        formData,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        handleSuccess(response.data.message);
        navigate("/tanks");
      } else {
        handleError(response.data.message);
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

  if (loadingTank) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading tank...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full bg-gray-100">
      <div className="flex-1 w-full px-4 py-8 lg:px-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}

          <div>
            <hr className="border-slate-200 mb-6" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-2 font-poppins">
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
              <label className="block text-sm font-medium text-foreground/80 mb-2 font-poppins">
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
              <label className="block text-sm font-medium text-foreground/80 mb-2 font-poppins">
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
              <label className="block text-sm font-medium text-foreground/80 mb-2 font-poppins">
                Capacity (Liters)
              </label>
              <input
                type="number"
                name="capacity"
                value={formData.capacity}
                onChange={handleChange}
                placeholder="Enter capacity in liters"
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                required
              />
            </div>

            {/* Daily Consumption */}
            <div>
              <label className="block text-sm font-medium text-foreground/80 mb-2 font-poppins">
                Daily Consumption (Liters)
              </label>
              <input
                type="number"
                name="dailyConsumption"
                value={formData.dailyConsumption}
                onChange={handleChange}
                placeholder="Enter daily consumption in liters"
                className="w-full px-4 py-3 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                required
              />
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
                {loading ? "Updating..." : "Update Tank"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditTankForm;
