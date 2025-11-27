import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Filter,
  X,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import api from "../api/axios";
import { handleError } from "../components/Common/SwalAlert";

// REMOVED: import ManagerLayout from "../components/Layout/ManagerLayout";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT

export default function DriverList() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState([]);
  const [filteredDrivers, setFilteredDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchId, setSearchId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const storedRole = sessionStorage.getItem("role") || "manager";
  const email = sessionStorage.getItem("email");

  useEffect(() => {
    fetchDrivers();
  }, []);

  useEffect(() => {
    filterDrivers();
  }, [drivers, searchId]);

  const fetchDrivers = async () => {
    setLoading(true);
    setError("");

    try {
      // Using relative path for production readiness
      const response = await api.get(
        "/ManagerAssignment/getAll-DriverbyManageerEmail",
        {
          params: { email: email },
        }
      );

      if (response.data.status) {
        // Ensure users array exists, otherwise default to empty array
        setDrivers(response.data.users || []);
      } else {
        setError(response.data.message || "Failed to fetch assignments");
        handleError(response.data.message);
      }
    } catch {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const filterDrivers = () => {
    let filtered = drivers;
    if (searchId.trim()) {
      filtered = filtered.filter((driver) =>
        driver.employeeID?.toString().includes(searchId.trim())
      );
    }
    setFilteredDrivers(filtered);
    setCurrentPage(1);
  };

  const handleSearch = () => {
    filterDrivers();
  };

  const clearSearch = () => {
    setSearchId("");
    setFilteredDrivers(drivers);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredDrivers.length / pageSize);
  const paginatedDrivers = filteredDrivers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Consolidated Loading/Error state check
  if (loading && drivers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading drivers...
          </p>
        </div>
      </div>
    );
  }

  return (
    // FIX: DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
            Driver List
          </h1>
          <p className="text-blue-950 font-poppins">
            View and search all drivers in the system
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-100 border border-red-300 backdrop-blur-sm">
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Filters Card */}
        <div className="mb-6 p-6 rounded-2xl bg-white backdrop-blur-xl shadow-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-gray-800 font-poppins">
              Filters & Search
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Search by Employee ID */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 font-poppins">
                Search by Employee ID
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchId}
                  onChange={(e) => setSearchId(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Enter Employee ID"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-indigo-50/50 border border-indigo-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200 transition-all outline-none text-sm font-poppins text-gray-700"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 col-span-2 lg:col-span-1 pt-6">
              <div className="flex gap-2">
                <button
                  onClick={handleSearch}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-br from-[#291be9] to-[#020483] text-white hover:shadow-lg hover:scale-[1.02] active:scale-100 transition-all duration-200 flex items-center justify-center gap-2 font-poppins text-sm"
                >
                  <Search className="h-4 w-4 text-white" />
                  Search
                </button>
                <button
                  onClick={clearSearch}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-br from-[#291be9] to-[#020483] text-white transition-all duration-200 flex items-center justify-center font-poppins text-sm"
                  title="Clear filters"
                >
                  <X className="h-5 w-5" />
                </button>
                <button
                  onClick={fetchDrivers}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-br from-[#291be9] to-[#020483] text-white transition-all duration-200 flex items-center justify-center text-sm"
                  title="Refresh"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Drivers Table */}
        <div className="rounded-2xl bg-white border border-gray-200 shadow-lg overflow-hidden mt-10">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr className="bg-indigo-600 text-white font-poppins">
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  Surname
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  Gender
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedDrivers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="h-16 w-16 rounded-full bg-gray-100 flex items-center justify-center">
                        <Search className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">
                        {loading
                          ? "Loading..."
                          : "No drivers found matching criteria."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedDrivers.map((driver) => (
                  <tr
                    key={driver.employeeID}
                    className="hover:bg-indigo-50/30 transition-all duration-150 font-poppins text-gray-700"
                  >
                    <td className="px-6 py-4 text-sm font-medium">
                      {driver.employeeID}
                    </td>
                    <td className="px-6 py-4 text-sm">{driver.employeeName}</td>
                    <td className="px-6 py-4 text-sm">
                      {driver.employeeSurname}
                    </td>
                    <td className="px-6 py-4 text-sm">{driver.email}</td>
                    <td className="px-6 py-4 text-sm">
                      {driver.employeegGender}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            driver.isActived ? "bg-green-500" : "bg-red-500"
                          }`}
                        ></span>
                        <span>{driver.isActived ? "Active" : "Inactive"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            navigate(`/profile/${driver.employeeID}`)
                          }
                          className="p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-all duration-200 hover:scale-105"
                          title="View Profile"
                        >
                          <Eye className="h-4 w-4 text-indigo-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="px-6 py-4 bg-gray-100 border-t border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-gray-800 font-semibold">
              Showing {paginatedDrivers.length} of {filteredDrivers.length}{" "}
              drivers (Total: {drivers.length})
            </p>
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
