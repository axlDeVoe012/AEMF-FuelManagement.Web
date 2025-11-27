import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  X,
  Fuel,
  Calendar,
  MapPin,
  Droplet,
  User,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import api from "../api/axios";

export const DriverLogRefuelHistory = () => {
  const storedRole = "driver";
  const [fuelLogData, setFuelLogData] = useState([]);
  const [searchTank, setSearchTank] = useState("");
  const [filteredFuelLogs, setFilteredFuelLogs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFuelLogs();
  }, []);

  useEffect(() => {
    filterFuelLogs();
  }, [fuelLogData, searchTank]);

  const fetchFuelLogs = async () => {
    try {
      setLoading(true);
      const email = sessionStorage.getItem("email");
      if (!email) {
        setError("No user email found in session.");
        setLoading(false);
        return;
      }

      const response = await api.get(
        `https://localhost:7096/api/RefuelReport/getAll-report-forUserByEmail?email=${encodeURIComponent(
          email
        )}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.status === 200 && Array.isArray(response.data)) {
        setFuelLogData(response.data);
        setFilteredFuelLogs(response.data);
      } else {
        setError(response.data?.message || "Failed to fetch refuel logs.");
      }
    } catch (err) {
      console.error("Error fetching refuel logs:", err);
      setError("Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const filterFuelLogs = () => {
    let filtered = fuelLogData;
    if (searchTank.trim()) {
      filtered = filtered.filter((log) =>
        log.tankID?.toLowerCase().includes(searchTank.trim().toLowerCase())
      );
    }
    setFilteredFuelLogs(filtered);
  };

  const clearSearch = () => {
    setSearchTank("");
    setFilteredFuelLogs(fuelLogData);
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6 font-poppins text-slate-800">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
              Fuel Logs
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              History of your recent refueling activities.
            </p>
          </div>

          {/* Search Bar - Mobile Optimized */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
              <input
                type="text"
                value={searchTank}
                onChange={(e) => setSearchTank(e.target.value)}
                placeholder="Search by Tank ID..."
                className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm"
              />
              {searchTank && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Error State */}
          {error && (
            <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm font-medium flex items-center gap-2">
              <Filter className="h-4 w-4" />
              {error}
            </div>
          )}

          {/* Content */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 bg-slate-200 rounded-xl animate-pulse"
                ></div>
              ))}
            </div>
          ) : filteredFuelLogs.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Fuel className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                No logs found
              </h3>
              <p className="text-slate-500 text-sm">
                Try adjusting your search.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile View: Cards */}
              <div className="grid grid-cols-1 md:hidden gap-4">
                {filteredFuelLogs.map((log, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-3 active:scale-[0.98] transition-transform"
                  >
                    <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-indigo-50 rounded-lg">
                          <Fuel className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">
                            {log.tankID}
                          </p>
                          <p className="text-xs text-slate-500">
                            {log.fuelType}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-lg font-bold text-slate-900">
                          {log.refuelAmount}
                        </span>
                        <span className="text-xs font-medium text-slate-500 ml-0.5">
                          L
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(log.refuelDate).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">{log.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600 col-span-2">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span className="truncate">{log.driverFullName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop View: Table (Hidden on Mobile) */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Driver
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Tank ID
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Location
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredFuelLogs.map((log, index) => (
                      <tr
                        key={index}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700 font-medium">
                          {log.driverFullName}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {new Date(log.refuelDate).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-slate-800">
                          {log.refuelAmount} L
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-indigo-600 font-medium">
                          {log.tankID}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 py-1 text-xs font-medium bg-slate-100 text-slate-600 rounded-full border border-slate-200">
                            {log.fuelType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {log.location}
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
};
