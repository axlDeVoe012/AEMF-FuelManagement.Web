import React, { useState, useEffect } from "react";
import {
  Calendar,
  Fuel,
  MapPin,
  User,
  Gauge,
  FileDigit,
  ArrowLeft,
  Search,
} from "lucide-react";
import api from "../../api/axios";
import { useNavigate } from "react-router-dom";
import SidebarNavigationSlimDemo from "./SidebarNavigationSlimDemo";
import { DynamicTwoPaneSidebar } from "./Sidebar/DynamicTwoPaneSidebar";

function RefuelReport() {
  const [refuels, setRefuels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [fuelFilter, setFuelFilter] = useState("All");

  const navigate = useNavigate();
  const storedRole = sessionStorage.getItem("role");

  // --- FIX 1: Add State for Sidebar and Mobile check ---
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // --- FIX 2: Add Resize Listener ---
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Fetch all recent refuels
  const fetchRefuelReport = async () => {
    try {
      const res = await api.get("/RefuelReport/recent", {
        withCredentials: true,
      });

      setRefuels(res.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefuelReport();
  }, []);

  // Helper to filter data
  const getFilteredRefuels = () => {
    return refuels.filter((item) => {
      const matchesFuel =
        fuelFilter === "All" ||
        item.fuelType?.toLowerCase() === fuelFilter.toLowerCase();

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        item.vehicleName?.toLowerCase().includes(search) ||
        item.driverFullName?.toLowerCase().includes(search) ||
        item.location?.toLowerCase().includes(search) ||
        item.vin?.toLowerCase().includes(search) ||
        item.tankID?.toLowerCase().includes(search);

      return matchesFuel && matchesSearch;
    });
  };

  const filteredRefuels = getFilteredRefuels();

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        {/* Back Button */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate("/managerdashboard")}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
        {/* Page Header */}
        <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950 mb-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
            Refuel Reports
          </h1>
          <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
            This page displays the fuel refill history for the mining fleet
            system. View detailed refueling records, filter by fuel type, and
            search for specific vehicles, drivers, or locations. All refueling
            activities are tracked for compliance and operational insights.
          </p>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center h-[80vh] text-lg font-semibold text-gray-600">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4338CA]"></div>
              <p>Loading refuel reports...</p>
            </div>
          </div>
        ) : (
          <>
            {/* filtering and search data */}
            <div className="bg-white border border-gray-300 rounded-xl shadow-sm p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="relative w-full lg:w-1/2">
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by Driver, Vehicle, VIN, Tank ID, Location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4338CA] focus:border-transparent"
                  />
                </div>

                <div className="flex gap-3">
                  {["All", "Petrol", "Diesel"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setFuelFilter(f)}
                      className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                        fuelFilter === f
                          ? "bg-[#4338CA] text-white shadow"
                          : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-300 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-300">
                <h2 className="text-xl font-semibold text-gray-900">
                  Refueling Records
                </h2>
                <p className="text-gray-600 text-sm">
                  {filteredRefuels.length} record(s) found
                </p>
              </div>

              <div className="px-6 py-6 space-y-6">
                {filteredRefuels.map((item) => (
                  <div
                    key={item.reportID}
                    className="border border-gray-200 rounded-lg p-5 hover:shadow transition-all duration-150 bg-gray-50"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4">
                      <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                        <Fuel className="h-5 w-5 text-gray-500" />
                        {item.vehicleName}
                      </h2>

                      <div className="flex items-center gap-2 text-sm bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        {new Date(item.refuelDate).toLocaleString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Driver:</span>
                        <span className="font-medium text-gray-900">
                          {item.driverFullName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Fuel className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Fuel Type:</span>
                        <span
                          className={`font-medium px-2 py-0.5 rounded-full text-xs ${
                            item.fuelType === "Petrol"
                              ? "bg-orange-100 text-orange-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {item.fuelType}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Fuel className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Refueled:</span>
                        <span className="font-semibold text-gray-900">
                          {item.refuelAmount} L
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Gauge className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Current Fuel:</span>
                        <span className="font-semibold text-gray-900">
                          {item.currentAmount} L
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Location:</span>
                        <span className="font-medium text-gray-900">
                          {item.location}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <FileDigit className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">VIN:</span>
                        <span className="font-mono font-semibold text-gray-900">
                          {item.vin}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Fuel className="h-4 w-4 text-gray-400" />
                        <span className="text-gray-600">Tank ID:</span>
                        <span className="font-semibold text-gray-900">
                          {item.tankID}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredRefuels.length === 0 && (
                  <div className="text-center py-12">
                    <Fuel className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg">
                      No matching refuel records
                    </p>
                    <p className="text-gray-400 text-sm">
                      Try adjusting your search or filters
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DynamicTwoPaneSidebar>
  );
}

export default RefuelReport;
