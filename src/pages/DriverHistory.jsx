import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";
import {
  Search,
  Filter,
  X,
  RefreshCw,
  MapPin,
  Calendar,
  User,
  Activity,
  Clock,
  // ArrowDown, // Removed: Was causing rendering issues when not needed in logic
} from "lucide-react";
// --- FIX: Correcting the import path based on typical structure ---
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

const allTripHistoryData = [
  {
    tripId: "TRIP12345",
    pickedupLocation: "123 Main St, Cityville",
    dropoffLocation: "456 Elm St, Townsville",
    tripStartDate: "2024-06-01 10:00 AM",
    tripEndDate: "2024-06-01 11:00 AM",
    assignedBy: "Dispatcher John",
    tripStatus: "Completed",
    trip: "TRIP-001",
  },
  {
    tripId: "TRIP67890",
    pickedupLocation: "789 River Rd, Northburg",
    dropoffLocation: "101 Peak Ave, Southville",
    tripStartDate: "2024-06-05 08:30 AM",
    tripEndDate: "2024-06-05 01:15 PM",
    assignedBy: "Dispatcher Jane",
    tripStatus: "Canceled",
    trip: "TRIP-002",
  },
  {
    tripId: "TRIP6784560",
    pickedupLocation: "789 River Rd, Northburg",
    dropoffLocation: "101 Peak Ave, Southville",
    tripStartDate: "2024-06-05 08:30 AM",
    tripEndDate: "2024-06-05 01:15 PM",
    assignedBy: "Dispatcher Jane",
    tripStatus: "Completed",
    trip: "TRIP-003",
  },
];

const allAssignedVehicles = [
  {
    assignmentDate: "2024-05-15",
    unassignedDate: "2024-06-01",
    vehicleId: "VEH123",
    licensePlate: "ABC-1234",
    vehicleStatus: "Active",
  },
  {
    assignmentDate: "2024-06-02",
    unassignedDate: "2024-06-15",
    vehicleId: "VEH456",
    licensePlate: "XYZ-5678",
    vehicleStatus: "Unactive",
  },
];

const fuelLogs = [
  {
    logId: "LOG001",
    currentFuelLevel: 70,
    refuelTank: "TANK-001",
    fuelAmount: 50,
  },
  {
    logId: "LOG002",
    currentFuelLevel: 80,
    refuelTank: "TANK-002",
    fuelAmount: 60,
  },
  {
    logId: "LOG003",
    currentFuelLevel: 65,
    refuelTank: "TANK-003",
    fuelAmount: 55,
  },
];

export function DriverHistory() {
  const storedRole = sessionStorage.getItem("role") || "driver";
  const navigate = useNavigate();
  const [tripHistory, setTripHistory] = useState([]);
  const [assignedVehicles, setAssignedVehicles] = useState([]);
  const [fuelLogData, setFuelLogData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // DynamicTwoPaneSidebar handles this now.

  useEffect(() => {
    setTripHistory(allTripHistoryData);
    setAssignedVehicles(allAssignedVehicles);
    setFuelLogData(fuelLogs);
  }, []);

  const getTripStatusColor = (status) => {
    switch (status) {
      case "Completed":
        return "text-green-600";
      case "Canceled":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getVehicleStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "text-green-600";
      case "Unactive":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const filteredTrips = tripHistory.filter((trip) => {
    const term = searchTerm.toLowerCase();
    return (
      trip.tripId.toLowerCase().includes(term) ||
      trip.pickedupLocation.toLowerCase().includes(term) ||
      trip.dropoffLocation.toLowerCase().includes(term) ||
      trip.assignedBy.toLowerCase().includes(term) ||
      trip.tripStatus?.toLowerCase().includes(term) ||
      trip.trip.toLowerCase().includes(term)
    );
  });

  const filteredVehicles = assignedVehicles.filter((vehicle) => {
    const term = searchTerm.toLowerCase();
    return (
      vehicle.vehicleId.toLowerCase().includes(term) ||
      vehicle.licensePlate.toLowerCase().includes(term) ||
      vehicle.vehicleStatus.toLowerCase().includes(term)
    );
  });

  const filteredFuelLogs = fuelLogData.filter((fuel) => {
    const term = searchTerm.toLowerCase();
    return (
      fuel.logId.toLowerCase().includes(term) ||
      fuel.refuelTank.toLowerCase().includes(term) ||
      fuel.fuelAmount.toString().includes(term)
    );
  });

  const getStatusBadge = (status) => {
    const styles =
      status === "Completed"
        ? "bg-green-100 text-green-700 border-green-200"
        : status === "Canceled"
        ? "bg-red-100 text-red-700 border-red-200"
        : "bg-blue-100 text-blue-700 border-blue-200";

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles}`}
      >
        {status}
      </span>
    );
  };

  return (
    // DynamicTwoPaneSidebar is the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper (Note: Removed the redundant flex-1 wrapper div inside the content area) */}
      <div className="w-full bg-gray-100 min-h-screen p-6 lg:p-8 font-poppins text-slate-800">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="h-fit w-fit p-2 bg-white rounded-lg flex items-center justify-center gap-2 shadow-sm hover:shadow-md hover:shadow-deep-indigo-light transition"
          >
            <IoMdArrowRoundBack size={18} className="text-indigo-600" />
            <span className="text-indigo-600 font-medium">Back</span>
          </button>

          <h2 className="text-4xl font-poppins text-gray-800 mb-6 text-center mt-6">
            DRIVER HISTORY OVERVIEW
          </h2>

          {/* Filters Card */}
          <div className="mb-6 p-6 rounded-2xl bg-white shadow-lg border border-gray-200 w-full">
            <div className="flex items-center gap-2 mb-4">
              <Search className="h-5 w-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-gray-800 font-poppins">
                Search
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Global Search */}
              <div className="space-y-2 col-span-full">
                <label className="text-sm font-medium text-gray-700 font-poppins">
                  Search All Records
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search trips, vehicles, or fuel refills..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-indigo-50/10 border border-indigo-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all text-sm font-poppins"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Trip History */}
          <h1 className="text-3xl font-extrabold text-gray-800 mb-8 text-center mt-10">
            TRIP HISTORY
          </h1>
          {filteredTrips.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTrips.map((trip, index) => (
                <div
                  key={index}
                  className="p-6 bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl space-y-3 border border-gray-100"
                >
                  <h1 className="text-2xl font-bold text-indigo-600 border-b border-gray-300 pb-2 mb-2">
                    {trip.trip}
                  </h1>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Trip ID:{" "}
                    </strong>
                    {trip.tripId}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Pickup:{" "}
                    </strong>
                    {trip.pickedupLocation}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Drop-off:{" "}
                    </strong>
                    {trip.dropoffLocation}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Start:{" "}
                    </strong>
                    {trip.tripStartDate}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">End: </strong>
                    {trip.tripEndDate}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Assigned By:{" "}
                    </strong>
                    {trip.assignedBy}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Status:{" "}
                    </strong>
                    <span
                      className={`font-semibold ${getTripStatusColor(
                        trip.tripStatus
                      )}`}
                    >
                      {trip.tripStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">
              {searchTerm
                ? "No matching trips found."
                : "No trip history available."}
            </p>
          )}

          <hr className="my-12 border-t-2 border-gray-300" />

          {/* Assigned Vehicles */}
          <h1 className="text-3xl font-extrabold text-gray-800 mb-8 text-center mt-10">
            ASSIGNED VEHICLES
          </h1>
          {filteredVehicles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((vehicle, index) => (
                <div
                  key={index}
                  className="p-6 bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl space-y-3 border border-gray-100"
                >
                  <h1 className="text-2xl font-bold text-indigo-600 border-b border-gray-300 pb-2 mb-2">
                    {vehicle.vehicleId}
                  </h1>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Assignment Date:{" "}
                    </strong>
                    {vehicle.assignmentDate}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Unassignment Date:{" "}
                    </strong>
                    {vehicle.unassignedDate}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      License Plate:{" "}
                    </strong>
                    {vehicle.licensePlate}
                  </div>
                  <div>
                    <strong className="font-medium text-gray-700">
                      Status:{" "}
                    </strong>
                    <span
                      className={`font-semibold ${getVehicleStatusColor(
                        vehicle.vehicleStatus
                      )}`}
                    >
                      {vehicle.vehicleStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500">
              {searchTerm
                ? "No matching vehicles found."
                : "No assigned vehicles available."}
            </p>
          )}

          <hr className="my-12 border-t-2 border-gray-300" />

          {/* Fuel Logs */}
          <h1 className="text-3xl font-extrabold text-gray-800 mb-8 text-center mt-10">
            FUEL REFILL LOGS
          </h1>

          {filteredFuelLogs.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFuelLogs.map((fuelData, index) => (
                  <div
                    key={index}
                    className="p-6 bg-white shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl space-y-3 border border-gray-100"
                  >
                    <h1 className="text-2xl font-bold text-indigo-600 border-b border-gray-300 pb-2 mb-2">
                      {fuelData.logId}
                    </h1>
                    <div>
                      <strong className="font-medium text-gray-700">
                        Current Fuel (Liters):{" "}
                      </strong>
                      {fuelData.currentFuelLevel} L
                    </div>
                    <div>
                      <strong className="font-medium text-gray-700">
                        Refuel Tank:{" "}
                      </strong>
                      {fuelData.refuelTank}
                    </div>
                    <div>
                      <strong className="font-medium text-gray-700">
                        Refuel Amount:{" "}
                      </strong>
                      {fuelData.fuelAmount} L
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500">
              {searchTerm
                ? "No matching fuel logs found."
                : "No fuel refills were made."}
            </p>
          )}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}

export default DriverHistory;
