import React, { useState } from "react";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

// Helper functions defined inline to remove external dependency
const handleSuccess = (msg) => toast.success(msg);
const handleError = (msg) => toast.error(msg);

export default function AddVehicleForm() {
  const [formData, setFormData] = useState({
    vin: "",
    vehicleName: "",
    numberPlate: "",
    fuelLevel: 0,
    status: "",
    capacity: 0,
    consumption: 0,
    distanceTraveled: 0,
    mileage: 0,
    vehicleType: "",
    isAssigned: false,
    fuelType: "",
    lastMaintenanceDate: "",
  });

  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const vehicleTypes = [
    "Car",
    "Bus",
    "Truck",
    "Motorcycle",
    "Dump Truck",
    "Tipper Truck",
    "Water Bowser",
    "Fuel Truck",
    "Excavator",
    "Front-End Loader",
    "Bulldozer",
    "Grader",
    "Haul Truck",
    "Forklift",
    "Crane Truck",
    "Utility Vehicle (Bakkie)",
    "Tractor",
    "Scraper",
    "Drill Rig",
    "Shotcrete Machine",
    "Concrete Mixer Truck",
    "Service Vehicle",
    "Personnel Transport Vehicle",
    "Ambulance",
    "Fire Truck",
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Check required fields
    if (
      !formData.vin.trim() ||
      !formData.vehicleName.trim() ||
      !formData.numberPlate.trim() ||
      !formData.vehicleType ||
      !formData.fuelType ||
      !formData.status
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      // FIX: Explicitly convert numeric fields to Numbers before sending
      // This prevents the "Could not be converted to System.Double" error
      const payload = {
        ...formData,
        fuelLevel: Number(formData.fuelLevel),
        capacity: Number(formData.capacity),
        mileage: Number(formData.mileage),
        consumption: Number(formData.consumption),
        distanceTraveled: Number(formData.distanceTraveled),
      };

      // Changed 'api.post' to 'axios.post' to rely on standard library
      const response = await axios.post(
        "https://localhost:7096/api/Vehicle/create-Vehicle",
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setSuccess("Vehicle created successfully");
        handleSuccess(response.data.message);
        // Reset form data to empty fields
        setFormData({
          vin: "",
          vehicleName: "",
          numberPlate: "",
          fuelLevel: 0,
          status: "",
          capacity: 0,
          consumption: 0,
          distanceTraveled: 0,
          mileage: 0,
          vehicleType: "",
          isAssigned: false,
          fuelType: "",
          lastMaintenanceDate: "",
        });
        navigate("/admin/vehicles");
      } else {
        // If the API returns a validation error in the message, show it
        const errorMsg = response.data.errors
          ? JSON.stringify(response.data.errors)
          : response.data.message || "Failed to add vehicle";

        setError(errorMsg);
        handleError("Failed to add new vehicle");
      }
    } catch (error) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(error);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
        <Toaster />

        {error && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#EC3D24" }}
          >
            {error}
          </div>
        )}

        {success && (
          <div
            className="mb-4 text-sm text-white p-2 rounded-lg"
            style={{ backgroundColor: "#4338CA" }}
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
          {/*Vehicle information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Vehicle Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-poppins">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Vehicle Name (Brand and Name)
                </label>
                <input
                  type="text"
                  name="vehicleName"
                  value={formData.vehicleName}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  VIN Number
                </label>
                <input
                  type="text"
                  name="vin"
                  value={formData.vin}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Number Plate
                </label>
                <input
                  type="text"
                  name="numberPlate"
                  value={formData.numberPlate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Fuel Level
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="fuelLevel"
                  value={formData.fuelLevel}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Capacity
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Mileage
                </label>
                <input
                  type="number"
                  step="0.1"
                  name="mileage"
                  value={formData.mileage}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Vehicle Type
                </label>
                <select
                  name="vehicleType"
                  value={formData.vehicleType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 font-poppins border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                >
                  <option value="">Select Vehicle Type</option>
                  {vehicleTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Fuel Type
                </label>
                <select
                  name="fuelType"
                  value={formData.fuelType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border font-poppins rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                >
                  <option value="">Select Fuel Type</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                >
                  <option value="">Select Status</option>
                  <option value="Active">Active</option>
                  <option value="Idle">Idle</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Last Maintenance Date
                </label>
                <input
                  type="date"
                  name="lastMaintenanceDate"
                  value={formData.lastMaintenanceDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold py-2 rounded-lg hover:shadow-lg transition duration-300"
          >
            Add Vehicle
          </button>
        </form>
      </div>
    </div>
  );
}
