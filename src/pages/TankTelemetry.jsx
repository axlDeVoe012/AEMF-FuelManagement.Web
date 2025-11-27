import React, { useEffect, useState } from "react";
import api from "../api/axios";

const TankTelemetry = () => {
  const [tanks, setTanks] = useState([]);
  const [selectedTankId, setSelectedTankId] = useState("");
  const [fuelLevel, setFuelLevel] = useState("");
  const [serialNumber, setSerialNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const fetchTanks = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/Tank/GetAll-Tanks");
        if (response.data && response.data.result) {
          setTanks(response.data.result);
        } else {
          setError("Failed to load tanks data");
        }
      } catch (e) {
        setError("Error fetching tanks");
      } finally {
        setLoading(false);
      }
    };
    fetchTanks();
  }, []);

  const handleTankChange = (e) => {
    const tankId = e.target.value;
    setSelectedTankId(tankId);
    setFuelLevel("");
    setSuccessMessage("");
    setSubmitError("");
    const tank = tanks.find((t) => t.tankID === tankId);
    if (tank && tank.transponder && tank.transponder.serialNumber) {
      setSerialNumber(tank.transponder.serialNumber);
    } else {
      setSerialNumber("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    setSubmitError("");
    setSuccessMessage("");
    if (!serialNumber) {
      setSubmitError("No transponder serial number for selected tank");
      setSubmitLoading(false);
      return;
    }
    if (fuelLevel === "" || isNaN(Number(fuelLevel))) {
      setSubmitError("Please enter a valid fuel level");
      setSubmitLoading(false);
      return;
    }
    try {
      const payload = {
        serialNumber: serialNumber,
        fuelLevel: Number(fuelLevel),
      };
      await api.post("/Telemetry/transponder-reading", payload);
      setSuccessMessage("Telemetry data submitted successfully.");
      setFuelLevel("");
      setSelectedTankId("");
      setSerialNumber("");
    } catch (error) {
      setSubmitError("Failed to submit telemetry data");
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <h2 className="text-2xl font-bold mb-6 text-center text-blue-700">
        Update Tank Telemetry
      </h2>
      {loading ? (
        <p className="text-center text-gray-600">Loading tanks...</p>
      ) : error ? (
        <p className="text-center text-red-600 font-semibold">{error}</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="tankSelect"
              className="block mb-2 font-medium text-gray-700"
            >
              Select Tank:
            </label>
            <select
              id="tankSelect"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedTankId}
              onChange={handleTankChange}
              required
            >
              <option value="" disabled>
                -- Select a Tank --
              </option>
              {tanks.map((tank) => (
                <option key={tank.tankID} value={tank.tankID}>
                  {tank.tankID} ({tank.location})
                </option>
              ))}
            </select>
          </div>

          {selectedTankId && (
            <div>
              <label
                htmlFor="fuelLevel"
                className="block mb-2 font-medium text-gray-700"
              >
                Fuel Level:
              </label>
              <input
                id="fuelLevel"
                type="number"
                min="0"
                placeholder="Enter fuel level"
                className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={fuelLevel}
                onChange={(e) => setFuelLevel(e.target.value)}
                required
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-3 rounded hover:bg-blue-700 transition disabled:opacity-60"
            disabled={submitLoading || !selectedTankId}
          >
            {submitLoading ? "Submitting..." : "Submit"}
          </button>

          {submitError && (
            <p className="text-red-600 font-semibold mt-3 text-center">
              {submitError}
            </p>
          )}
          {successMessage && (
            <p className="text-green-600 font-semibold mt-3 text-center">
              {successMessage}
            </p>
          )}
        </form>
      )}
    </div>
  );
};

export default TankTelemetry;
