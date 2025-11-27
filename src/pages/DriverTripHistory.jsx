import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  X,
  RefreshCw,
  MapPin,
  Calendar,
  User,
  Hash,
  Activity,
  Clock,
  ArrowDown,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import { useDriverData } from "../data/driverData";
import { useDriverTripHistory } from "../hooks/useDriverTripHistory";

export function DriverTripHistory() {
  const storedRole = "driver";
  const { user } = useDriverData();
  const { tripHistory, loading, error, refetch } = useDriverTripHistory(
    user.email
  );
  const [searchTripId, setSearchTripId] = useState("");
  const [searchPickup, setSearchPickup] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [filteredTrips, setFilteredTrips] = useState([]);

  useEffect(() => {
    filterTrips();
  }, [tripHistory, searchTripId, searchPickup, statusFilter]);

  const filterTrips = () => {
    let filtered = tripHistory;

    if (searchTripId.trim()) {
      filtered = filtered.filter((trip) =>
        trip.tripId?.toLowerCase().includes(searchTripId.trim().toLowerCase())
      );
    }

    if (searchPickup.trim()) {
      filtered = filtered.filter((trip) =>
        trip.pickedupLocation
          ?.toLowerCase()
          .includes(searchPickup.trim().toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(
        (trip) => trip.tripStatus?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    setFilteredTrips(filtered);
  };

  const handleSearch = () => {
    filterTrips();
  };

  const clearSearch = () => {
    setSearchTripId("");
    setSearchPickup("");
    setStatusFilter("");
    setFilteredTrips(tripHistory);
  };

  useEffect(() => {
    setFilteredTrips(tripHistory);
  }, [tripHistory]);

  // Helper for badges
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
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6 font-poppins text-slate-800">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Trip History
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              View and manage your complete travel logs.
            </p>
          </div>

          {/* Filters Card - Optimized for Mobile */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Trip ID */}
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchTripId}
                  onChange={(e) => setSearchTripId(e.target.value)}
                  placeholder="Trip ID..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Pickup */}
              <div className="relative group">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchPickup}
                  onChange={(e) => setSearchPickup(e.target.value)}
                  placeholder="Location..."
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                />
              </div>

              {/* Status */}
              <div className="relative">
                <Activity className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer text-slate-700"
                >
                  <option value="">All Statuses</option>
                  <option value="Completed">Completed</option>
                  <option value="Canceled">Canceled</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  className="flex-1 bg-indigo-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex justify-center items-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span className="md:hidden lg:inline">Search</span>
                </button>
                <button
                  onClick={clearSearch}
                  className="p-2.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <button
                  onClick={refetch}
                  className="p-2.5 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                  title="Refresh"
                >
                  <RefreshCw className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Area */}
          {loading ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
              <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-3">
                <RefreshCw className="h-6 w-6 text-slate-300 animate-spin" />
              </div>
              <p className="text-slate-500 font-medium">
                Loading trip history...
              </p>
            </div>
          ) : error ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-red-300">
              <div className="h-12 w-12 rounded-full bg-red-50 border border-red-100 flex items-center justify-center mx-auto mb-3">
                <X className="h-6 w-6 text-red-300" />
              </div>
              <p className="text-red-500 font-medium">{error}</p>
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-slate-300">
              <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-3">
                <Search className="h-6 w-6 text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">
                No trip history found
              </p>
            </div>
          ) : (
            <>
              {/* --- MOBILE VIEW: CARDS (Visible on small screens) --- */}
              <div className="grid grid-cols-1 gap-4 md:hidden">
                {filteredTrips.map((trip) => (
                  <div
                    key={trip.tripId}
                    className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-4"
                  >
                    <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                      <div>
                        <span className="text-xs font-mono text-slate-400">
                          {trip.tripId}
                        </span>
                        <h3 className="font-semibold text-slate-800">
                          {trip.trip}
                        </h3>
                      </div>
                      {getStatusBadge(trip.tripStatus)}
                    </div>

                    {/* Visual Timeline for Mobile */}
                    <div className="relative pl-2 space-y-6">
                      {/* Vertical Line */}
                      <div className="absolute left-[7px] top-2 bottom-4 w-0.5 bg-slate-200"></div>

                      <div className="relative flex gap-3">
                        <div className="w-4 h-4 rounded-full border-2 border-indigo-600 bg-white z-10 shrink-0 mt-0.5"></div>
                        <div>
                          <p className="text-xs text-slate-400 mb-0.5">
                            Pick Up
                          </p>
                          <p className="text-sm font-medium text-slate-800 leading-tight">
                            {trip.pickedupLocation}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {trip.tripStartDate}
                          </p>
                        </div>
                      </div>

                      <div className="relative flex gap-3">
                        <div className="w-4 h-4 rounded-full border-2 border-emerald-500 bg-white z-10 shrink-0 mt-0.5"></div>
                        <div>
                          <p className="text-xs text-slate-400 mb-0.5">
                            Drop Off
                          </p>
                          <p className="text-sm font-medium text-slate-800 leading-tight">
                            {trip.dropoffLocation}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {trip.tripEndDate}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-600">
                          {trip.assignedBy}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* --- DESKTOP VIEW: TABLE (Hidden on mobile) --- */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Trip ID
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Vehicle
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Distance (km)
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Fuel Used (%)
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Avg Speed (km/h)
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Duration (min)
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Start Date
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        End Date
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredTrips.map((trip) => (
                      <tr
                        key={trip.tripId}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-slate-600 bg-slate-100 px-2 py-1 rounded">
                            {trip.tripId}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-700 font-medium">
                            {trip.vehicleName} ({trip.vehicleId})
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {trip.distanceKm}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {trip.fuelUsedPercent}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {trip.averageSpeed}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {trip.durationMinutes}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {trip.tripStartDate}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {trip.tripEndDate}
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(trip.tripStatus)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
