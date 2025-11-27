import React, { useState } from "react";
import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import ManagerLayout from "../components/Layout/ManagerLayout";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

function DriverDashboard() {
  const driver = {
    name: "John Doe",
    gender: "Male",
    vehicle: "ABC 1234",
  };

  const [trips, setTrips] = useState([
    {
      id: 1,
      tripDate: "2025-10-06",
      pickup: "Depot A",
      destination: "Station X",
      fuelLevel: 80,
      fuelUsed: 20,
      status: "Assigned",
    },
    {
      id: 2,
      tripDate: "2025-10-15",
      pickup: "Station X",
      destination: "Depot A",
      fuelLevel: 60,
      fuelUsed: 40,
      status: "In Progress",
    },
  ]);

  const updateStatus = (id, newStatus) => {
    setTrips((prevTrips) =>
      prevTrips.map((trip) =>
        trip.id === id ? { ...trip, status: newStatus } : trip
      )
    );
  };

  return (
    <ManagerLayout>
      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <h1 className="text-2xl md:text-3xl font-bold text-blue-600 text-center mb-2">
            Driver Dashboard
          </h1>
          <p className="text-center mb-6 text-gray-600">
            Welcome back, {driver.name}!
          </p>

          {/* Driver Info */}
          <div className="bg-blue-50 p-4 md:p-6 rounded-xl mb-6">
            <h2 className="text-lg md:text-xl font-semibold text-gray-800 mb-2">
              Driver Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-gray-700 text-sm md:text-base">
              <p>
                <span className="font-medium">Name:</span> {driver.name}
              </p>
              <p>
                <span className="font-medium">Gender:</span> {driver.gender}
              </p>
              <p>
                <span className="font-medium">Vehicle:</span> {driver.vehicle}
              </p>
            </div>
          </div>

          {/* Trips Table */}
          <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
            Assigned Trips
          </h2>

          <div className="overflow-x-auto mb-8">
            <table className="min-w-full border border-gray-200 rounded-lg text-sm md:text-base">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="py-3 px-2 md:px-4 text-left">ID</th>
                  <th className="py-3 px-2 md:px-4 text-left">Date</th>
                  <th className="py-3 px-2 md:px-4 text-left">Pickup</th>
                  <th className="py-3 px-2 md:px-4 text-left">Destination</th>
                  <th className="py-3 px-2 md:px-4 text-left">Fuel Level</th>
                  <th className="py-3 px-2 md:px-4 text-left">Fuel Used</th>
                  <th className="py-3 px-2 md:px-4 text-left">Status</th>
                  <th className="py-3 px-2 md:px-4 text-left">Update</th>
                </tr>
              </thead>
              <tbody>
                {trips.map((trip) => (
                  <tr
                    key={trip.id}
                    className="border-b hover:bg-gray-50 transition-colors"
                  >
                    <td className="py-2 px-2 md:px-4">{trip.id}</td>
                    <td className="py-2 px-2 md:px-4">{trip.tripDate}</td>
                    <td className="py-2 px-2 md:px-4">{trip.pickup}</td>
                    <td className="py-2 px-2 md:px-4">{trip.destination}</td>
                    <td className="py-2 px-2 md:px-4">{trip.fuelLevel}%</td>
                    <td className="py-2 px-2 md:px-4">{trip.fuelUsed} L</td>
                    <td className="py-2 px-2 md:px-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs md:text-sm font-medium ${
                          trip.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : trip.status === "In Progress"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {trip.status}
                      </span>
                    </td>
                    <td className="py-2 px-2 md:px-4">
                      <select
                        value={trip.status}
                        onChange={(e) => updateStatus(trip.id, e.target.value)}
                        className="border border-gray-300 rounded-lg p-1 text-xs md:text-sm focus:ring-2 focus:ring-blue-400"
                      >
                        <option>Assigned</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Fuel Report Section */}
          <div className="bg-white shadow-md rounded-xl p-6">
            <h2 className="text-xl md:text-2xl font-semibold text-gray-800 mb-4">
              Fuel Report
            </h2>
            <p className="text-gray-600 mb-6 text-sm md:text-base">
              Overview of fuel consumption per trip.
            </p>

            <div className="h-64 md:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trips}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="tripDate" />
                  <YAxis label={{ value: "Litres", angle: -90, position: "insideLeft" }} />
                  <Tooltip />
                  <Bar dataKey="fuelUsed" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </ManagerLayout>
  );
}

export default DriverDashboard;
