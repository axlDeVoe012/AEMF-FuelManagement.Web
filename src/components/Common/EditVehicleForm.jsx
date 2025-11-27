import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import { handleEdit } from "./SwalAlert";

export default function EditVehicleForm() {
  const { vin } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    vehicleName: "",
    numberPlate: "",
    fuelLevel: 0,
    status: "",
    capacity: 0,
    consumption: 0,
    distanceTraveled: 0,
    mileage: 0,
    vehicleType: "",
    fuelType: "",
    lastMaintenanceDate: "",
  });

  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchVehicle();
  }, [vin]);

  const fetchVehicle = async () => {
    setLoading(true);
    try {
      const response = await api.get(
        `https://localhost:7096/api/Vehicle/get-Vehicle?vin=${vin}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        const vehicle = response.data.vehicle;
        setFormData({
          vin: vehicle.vin,
          vehicleName: vehicle.vehicleName || "",
          numberPlate: vehicle.numberPlate || "",
          fuelLevel: vehicle.fuelLevel || 0,
          status: vehicle.status || "",
          capacity: vehicle.capacity || 0,
          consumption: vehicle.consumption || 0,
          distanceTraveled: vehicle.distanceTraveled || 0,
          mileage: vehicle.mileage || 0,
          vehicleType: vehicle.vehicleType || "",
          fuelType: vehicle.fuelType || "",
          lastMaintenanceDate: vehicle.lastMaintenanceDate
            ? new Date(vehicle.lastMaintenanceDate).toISOString().split("T")[0]
            : "",
        });
      } else {
        await Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data.message || "Failed to fetch vehicle",
        });
      }
    } catch (err) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to server",
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.vehicleName ||
      !formData.numberPlate ||
      !formData.vehicleType ||
      !formData.fuelType
    ) {
      await Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please fill in all required fields.",
      });
      return;
    }

    const result = await handleEdit();
    if (!result.isConfirmed) return;

    try {
      const payload = {
        ...formData,
      };
      const response = await api.put(
        `https://localhost:7096/api/Vehicle/update-Vehicle?vin=${vin}`,
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        await Swal.fire({
          icon: "success",
          title: "Success",
          text: response.data.message,
          timer: 2000,
          showConfirmButton: false,
        });
        navigate("/admin/vehicles");
      } else {
        await Swal.fire({
          icon: "error",
          title: "Error",
          text: response.data.message || "Failed to update vehicle",
        });
      }
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to connect to server",
      });
      console.error(error);
    }
  };

  const handleCancel = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "Any unsaved changes will be lost.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4338CA",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, cancel",
      cancelButtonText: "No, stay",
    }).then((result) => {
      if (result.isConfirmed) {
        navigate("/admin/vehicles");
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading vehicle data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 p-8">
        <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
          {/*Vehicle information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Vehicle Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  Capacity (L)
                </label>
                <input
                  type="number"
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
                  Consumption (L/100km)
                </label>
                <input
                  type="number"
                  step="0.01"
                  name="consumption"
                  value={formData.consumption}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Distance Traveled (km)
                </label>
                <input
                  type="number"
                  name="distanceTraveled"
                  value={formData.distanceTraveled}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Mileage (km/L)
                </label>
                <input
                  type="number"
                  step="0.01"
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
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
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
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                >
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
          <div className="flex gap-4">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold py-2 rounded-lg hover:shadow-lg transition duration-300"
            >
              Update Vehicle
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 transition duration-300"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
