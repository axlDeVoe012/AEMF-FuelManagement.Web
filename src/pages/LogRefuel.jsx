import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Eye,
  Fuel,
  MapPin,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import api from "../api/axios";
import { Toaster, toast } from "react-hot-toast";
import { useDriverData } from "../data/driverData";
import useFullVehicleData from "../hooks/useFullVehicleData";
import {
  calculateTankPercentage,
  getFuelTypeColor,
} from "../components/Common/helpers";

export default function RefuelPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    vehicleVin: "",
    currentFuel: "",
    refuelTank: "",
    tankId: "",
    refuelAmount: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tanks, setTanks] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTank, setSelectedTank] = useState(null);
  const [fullRefill, setFullRefill] = useState(false);

  const { assignments, loading: assignmentsLoading, user } = useDriverData();
  const { fullVehicleData, loading: vehicleLoading } =
    useFullVehicleData(assignments);

  const storedRole = sessionStorage.getItem("role") || "driver";

  const activeVehicles = useMemo(
    () =>
      assignments
        .filter((assignment) => assignment.isActive)
        .map((assignment) => ({
          vin: assignment.vin,
          name: fullVehicleData[assignment.vin]?.vehicleName || "Unknown",
          numberPlate: fullVehicleData[assignment.vin]?.numberPlate || "N/A",
          currentFuel: fullVehicleData[assignment.vin]?.fuelLevel || 0,
          capacity: fullVehicleData[assignment.vin]?.capacity || 0,
        })),
    [assignments, fullVehicleData]
  );

  const activeVehicle = activeVehicles[0];
  const capacity = activeVehicle?.capacity || 0;

  const currentFuelPercent = parseFloat(formData.currentFuel || 0);

  const currentFuelLiters =
    capacity > 0 ? (currentFuelPercent / 100) * capacity : 0;

  const refuelAmountLiters = parseFloat(formData.refuelAmount || 0);

  const projectedTotalLiters = currentFuelLiters + refuelAmountLiters;

  const projectedPercent =
    capacity > 0 ? (projectedTotalLiters / capacity) * 100 : 0;

  useEffect(() => {
    if (activeVehicles.length === 1) {
      setFormData((prev) => ({
        ...prev,
        vehicleVin: activeVehicles[0].vin,
        currentFuel: activeVehicles[0].currentFuel,
      }));
    }
  }, [activeVehicles]);

  useEffect(() => {
    fetchTanks();
  }, []);

  const fetchTanks = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/Tank/GetAll-Tanks", {
        withCredentials: true,
        validateStatus: () => true,
      });

      if (data.status) {
        setTanks(data.result || []);
      } else {
        throw new Error(data.message || "Failed to fetch tanks");
      }
    } catch (err) {
      console.error("Tank fetch error:", err);
      setError(err.message || "Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "refuelTank") {
      const selectedTank = tanks.find(
        (tank) => tank.tankID.toString() === value
      );
      setFormData({
        ...formData,
        refuelTank: value,
        tankId: selectedTank ? selectedTank.tankID : "",
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleViewTank = () => {
    if (formData.refuelTank) {
      const tank = tanks.find(
        (t) => t.tankID.toString() === formData.refuelTank
      );
      setSelectedTank(tank);
      setIsModalOpen(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    if (!user?.email) {
      toast.error("User email not found. Please log in again.");
      setSubmitting(false);
      return;
    }

    if (
      !formData.vehicleVin ||
      !formData.refuelTank ||
      !formData.refuelAmount ||
      formData.currentFuel === ""
    ) {
      toast.error("Please fill in all required fields.");
      setSubmitting(false);
      return;
    }

    const vehicle = activeVehicles[0];
    const capacity = vehicle?.capacity || 0;

    const currentFuelPercent = parseFloat(formData.currentFuel || 0);
    const currentFuelLiters = (currentFuelPercent / 100) * capacity;
    const refuelAmountLiters = parseFloat(formData.refuelAmount || 0);

    const projectedTotalLiters = currentFuelLiters + refuelAmountLiters;
    const finalPercentage =
      capacity > 0
        ? parseFloat(((projectedTotalLiters / capacity) * 100).toFixed(2))
        : 0;

    const TOLERANCE_LITERS = 0.1;
    const isOverCapacity = projectedTotalLiters > capacity + TOLERANCE_LITERS;

    if (isOverCapacity) {
      const confirmSubmit = window.confirm(
        `Warning: Based on a starting level of ${currentFuelPercent}% and adding ${
          formData.refuelAmount
        }L, the total (${projectedTotalLiters.toFixed(
          1
        )}L) exceeds the vehicle capacity of ${capacity}L.\n\nPlease ensure you have updated the 'Fuel Level Before Refuel' correctly.\n\nClick OK to submit anyway, or Cancel to correct the data.`
      );

      if (!confirmSubmit) {
        setSubmitting(false);
        return;
      }
    }

    const payload = {
      refuelDate: new Date().toISOString(),
      refuelAmount: finalPercentage || 0,
      currentAmount: parseFloat(formData.currentFuel) || 0,
      vin: formData.vehicleVin,
      tankID: formData.refuelTank,
      userEmail: user.email,
    };

    if (isNaN(payload.refuelAmount) || payload.refuelAmount <= 0) {
      toast.error("Please enter a valid refuel amount greater than 0.");
      setSubmitting(false);
      return;
    }
    if (isNaN(payload.currentAmount) || payload.currentAmount < 0) {
      toast.error("Please enter a valid current fuel amount (0 or greater).");
      setSubmitting(false);
      return;
    }

    try {
      const response = await api.post("/RefuelReport/submit", payload, {
        withCredentials: true,
        validateStatus: () => true,
      });

      if (response.status >= 200 && response.status < 300) {
        toast.success("Refuel record saved successfully!");
        setFormData({
          vehicleVin: activeVehicles.length === 1 ? activeVehicles[0].vin : "",
          currentFuel:
            activeVehicles.length === 1 ? activeVehicles[0].currentFuel : "",
          refuelTank: "",
          tankId: "",
          refuelAmount: "",
        });
      } else {
        toast.error(
          `Error: ${response.data?.message || "Unexpected error occurred."}`
        );
      }
    } catch (err) {
      console.error("Submit error:", {
        errorMessage: err.message,
        payload,
        error: err,
      });
      toast.error("Failed to connect to the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <Toaster position="top-center" containerClassName="mt-16 md:mt-4" />

      {/* MAIN WRAPPER 
        - min-h-[100dvh]: Solves mobile browser address bar jumping issues
        - flex-col: Stacks content
        - bg-gray-50: Light background
      */}
      <div className="relative w-full min-h-[100dvh] flex flex-col items-center justify-start md:justify-center bg-gray-50/50 md:py-10">
        {/* CONTENT CARD 
          - w-full max-w-2xl: Width constraints for desktop
          - Mobile: Rounded-none, Shadow-none, Full height (looks like native app)
          - Desktop: Rounded-3xl, Shadow-xl, Bordered
        */}
        <div className="w-full md:max-w-2xl bg-white md:rounded-3xl md:shadow-xl md:shadow-indigo-900/5 md:border border-white relative flex flex-col min-h-[100dvh] md:min-h-fit transition-all duration-300">
          {/* Top Decoration Bar (Desktop Only) */}
          <div className="hidden md:block h-2 w-full bg-gradient-to-r from-[#4338CA] via-[#6366f1] to-[#EC3D24]"></div>

          {/* STICKY HEADER 
             - sticky top-0: Keeps it visible while scrolling form
             - z-20: Above form elements
             - pt-safe: Safe area padding for iPhones with notches
          */}
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-100 px-4 sm:px-6 py-4 flex items-center gap-4 shadow-sm md:shadow-none">
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 text-gray-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-full transition-all active:scale-95 touch-manipulation"
              aria-label="Go Back"
            >
              <ArrowLeft size={24} />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
                Log Refuel
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 font-medium truncate max-w-[200px] sm:max-w-none">
                Record fuel usage & tank details
              </p>
            </div>
          </div>

          {/* SCROLLABLE CONTENT AREA */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24 md:pb-8">
            {/* Warning / Info Banner */}
            <div className="mb-6 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3 text-sm text-amber-800">
              <AlertTriangle className="shrink-0 h-5 w-5 mt-0.5" />
              <p>
                Ensure accurate fuel levels and tank selection for proper
                inventory tracking.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 text-sm text-red-700 animate-in fade-in">
                <AlertCircle className="shrink-0 h-5 w-5 mt-0.5" />
                <div>
                  <p className="font-bold">Submission Error</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Assigned Vehicle */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Assigned Vehicle
                </label>
                {assignmentsLoading || vehicleLoading ? (
                  <div className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 animate-pulse">
                    Loading vehicle...
                  </div>
                ) : activeVehicles.length > 0 ? (
                  <div className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                      <CheckCircle2 size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-gray-900 leading-tight">
                        {activeVehicles[0].name}
                      </span>
                      <span className="font-mono text-xs text-gray-500">
                        {activeVehicles[0].numberPlate}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full text-base bg-red-50 border border-red-100 text-red-700 rounded-2xl px-4 py-3.5">
                    No active vehicle assigned
                  </div>
                )}
              </div>

              {/* Current Fuel */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Current Fuel Level (%)
                </label>
                <input
                  type="number"
                  name="currentFuel"
                  value={formData.currentFuel}
                  readOnly
                  className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 cursor-not-allowed focus:outline-none"
                />
              </div>

              {/* Refuel Tank */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Refuel Tank <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <select
                      name="refuelTank"
                      value={formData.refuelTank}
                      onChange={handleChange}
                      className="w-full text-base appearance-none bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 pr-10 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium"
                      required
                    >
                      <option value="">
                        {loading ? "Loading..." : "Select Tank"}
                      </option>
                      {!loading &&
                        tanks.map((tank) => (
                          <option key={tank.tankID} value={tank.tankID}>
                            {tank.tankType} - {tank.location}
                          </option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleViewTank}
                    disabled={!formData.refuelTank}
                    className={`px-4 rounded-2xl transition-all flex items-center justify-center shrink-0 ${
                      formData.refuelTank
                        ? "bg-indigo-100 text-indigo-600 hover:bg-indigo-200 active:scale-95"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    aria-label="View Tank Details"
                  >
                    <Eye size={22} />
                  </button>
                </div>
              </div>

              {/* Refuel Amount */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">
                  Refuel Amount (L) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="refuelAmount"
                  value={formData.refuelAmount}
                  onChange={handleChange}
                  placeholder="e.g., 45.5"
                  inputMode="decimal"
                  className="w-full text-base bg-gray-50 border border-gray-200 text-gray-900 rounded-2xl px-4 py-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium placeholder:text-gray-400"
                  required
                  min="0"
                  onKeyDown={(e) => {
                    if (e.key === "-" || e.key === "e") {
                      e.preventDefault();
                    }
                  }}
                />
              </div>

              {/* Projection Card */}
              {formData.refuelAmount && (
                <div className="p-4 bg-blue-50 border border-blue-100 rounded-2xl animate-in slide-in-from-top-2 fade-in">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">
                        Projected Total Volume
                      </p>
                      <p className="text-2xl font-bold text-blue-900">
                        {projectedTotalLiters.toFixed(1)}{" "}
                        <span className="text-sm font-normal">L</span>
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        (Current: {currentFuelLiters.toFixed(1)}L + Refuel:{" "}
                        {refuelAmountLiters}L)
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">
                        New Level
                      </p>
                      <span
                        className={`text-2xl font-bold ${
                          projectedPercent > 100
                            ? "text-red-600"
                            : "text-blue-700"
                        }`}
                      >
                        {projectedPercent.toFixed(0)}%
                      </span>
                    </div>
                  </div>

                  {projectedPercent > 100 && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-red-600 font-bold bg-red-100/50 p-2 rounded-lg">
                      <AlertTriangle size={14} />
                      Warning: Exceeds Tank Capacity of {capacity}L!
                    </div>
                  )}
                </div>
              )}

              {/* Submit Button - Large touch target */}
              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-2 rounded-full font-medium text-white shadow-xl shadow-indigo-500/20 text-lg transition-all active:scale-[0.98] touch-manipulation mt-4 ${
                  submitting
                    ? "bg-gray-300 cursor-not-allowed shadow-none"
                    : "bg-gradient-to-r from-[#1601fa] to-[#00039e] hover:brightness-110 hover:shadow-indigo-500/30"
                }`}
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="h-5 w-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  "Submit Log"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* TANK DETAILS MODAL 
        - z-50: High z-index
        - items-end sm:items-center: Sheet-like animation from bottom on mobile, Center on desktop
      */}
      {isModalOpen && selectedTank && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
          <div
            className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">Tank Details</h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6 bg-gray-50/50">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white rounded-2xl shadow-sm text-indigo-600 border border-gray-100">
                  <Fuel className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {selectedTank.tankID}
                  </h3>
                  <div className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                    <MapPin className="h-3.5 w-3.5" /> {selectedTank.location}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
                    Fuel Type
                  </p>
                  <p
                    className="font-bold text-base mt-1"
                    style={{ color: getFuelTypeColor(selectedTank.fuelType) }}
                  >
                    {selectedTank.fuelType}
                  </p>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-gray-100 text-center shadow-sm">
                  <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">
                    Current Level
                  </p>
                  <p className="font-bold text-base mt-1 text-gray-700">
                    {calculateTankPercentage(selectedTank).toFixed(0)}%
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
                <div className="flex justify-between text-xs text-gray-500 font-medium">
                  <span>Capacity Usage</span>
                  <span className="text-gray-900">
                    {selectedTank.capacity.toLocaleString()} L
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-500 rounded-full"
                    style={{
                      width: `${calculateTankPercentage(selectedTank)}%`,
                      backgroundColor:
                        calculateTankPercentage(selectedTank) > 30
                          ? "#22C55E"
                          : calculateTankPercentage(selectedTank) > 15
                          ? "#F59E0B"
                          : "#EC3D24",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-white border-t border-gray-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full py-3.5 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 active:scale-[0.98] transition-all"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </DynamicTwoPaneSidebar>
  );
}
