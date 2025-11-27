import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { handleError, handleSuccess } from "./SwalAlert";

export default function AddTransponderForm() {
  const [formData, setFormData] = useState({
    serialNumber: "",
    sensorType: "",
    lastFuelReading: 0,
  });

  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  // Note for devs please read and suggest which forms to take out
  const sensorTypes = [
    "Ultrasonic", // Uses sound waves to measure distance from the sensor to the fuel surface
    "Radar", // Uses radio waves, suitable for harsh environments and high accuracy
    "Capacitive", // Measures change in capacitance based on fuel level
    "Resistive", // Simple and low-cost, uses float with varying resistance
    "Optical", // Detects presence/absence of fuel using light refraction/reflection
    "Magnetostrictive", // Very accurate, uses float with magnetic field and waveguide
    "Hydrostatic", // Measures pressure at the bottom of the tank, correlates to fuel height
    "Float-based", // Traditional method using mechanical float arm (often with resistive or reed switch)
    "TDR (Time Domain Reflectometry)", // Uses pulse reflection along a probe to measure level
    "Load Cell", // Measures the weight of the tank to estimate fuel quantity
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : type === "number"
          ? parseFloat(value) || 0
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.serialNumber || !formData.sensorType) {
      setError("Please fill in all required fields.");
      return;
    }

    try {
      const payload = {
        ...formData,
      };
      const response = await api.post(
        `https://localhost:7096/api/Transponder/register-Transponder`,
        payload,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setSuccess("Transponder added to system successfully");
        handleSuccess(response.data.message);
        navigate("/transponderList");
        setFormData({
          serialNumber: "",
          sensorType: "",
          lastFuelReading: 0,
        });
      } else {
        setError("Failed to add transponder");
        handleError(error);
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
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold font-poppins mb-4">
              Transponder Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-poppins">
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Serial Number
                </label>
                <input
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 text-sm mb-1">
                  Sensor Type
                </label>
                <select
                  name="sensorType"
                  value={formData.sensorType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 font-poppins border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: "#4338CA" }}
                >
                  <option value="">Select Sensor Type</option>
                  {sensorTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold py-2 rounded-lg hover:shadow-lg transition duration-300"
          >
            Register Transponder
          </button>
        </form>
      </div>
    </div>
  );
}
