import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { IoMdArrowRoundBack } from "react-icons/io";
import {
  Search,
  Filter,
  X,
  RefreshCw,
  Eye,
  Calendar,
  Hash,
  FileText,
  Activity,
} from "lucide-react";
// REMOVED: import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT PATH
import { useDriverData } from "../data/driverData";
import useFullVehicleData from "../hooks/useFullVehicleData";
import ViewAssignmentDetails from "../components/Common/ViewAssignmentDetails";

export function DriverAssignedHistory() {
  const storedRole = sessionStorage.getItem("role") || "driver";
  const navigate = useNavigate();
  const [searchVehicleId, setSearchVehicleId] = useState("");
  const [searchLicensePlate, setSearchLicensePlate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [assignedVehicles, setAssignedVehicles] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [filteredVehicles, setFilteredVehicles] = useState([]);

  const { assignments, loading: assignmentsLoading } = useDriverData();
  const { fullVehicleData, loading: vehicleLoading } =
    useFullVehicleData(assignments);

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // DynamicTwoPaneSidebar handles this now.

  useEffect(() => {
    if (assignments.length > 0) {
      const historyData = assignments.map((assignment) => ({
        assignmentDate: assignment.assignmentDate
          ? new Date(assignment.assignmentDate).toLocaleDateString()
          : "N/A",
        unassignedDate: assignment.actualUnassignmentDate
          ? new Date(assignment.actualUnassignmentDate).toLocaleDateString()
          : assignment.plannedUnassignmentDate
          ? new Date(assignment.plannedUnassignmentDate).toLocaleDateString()
          : "N/A",
        vehicleId: assignment.vin,
        licensePlate: fullVehicleData[assignment.vin]?.numberPlate || "N/A",
        vehicleStatus: assignment.isActive ? "Active" : "Inactive",
        assignment: assignment,
      }));
      setAssignedVehicles(historyData);
    }
  }, [assignments, fullVehicleData]);

  const handleViewDetails = (vehicle) => {
    setSelectedAssignment(vehicle.assignment);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedAssignment(null);
  };

  useEffect(() => {
    filterVehicles();
  }, [assignedVehicles, searchVehicleId, searchLicensePlate, statusFilter]);

  const filterVehicles = () => {
    let filtered = assignedVehicles;

    if (searchVehicleId.trim()) {
      filtered = filtered.filter((vehicle) =>
        vehicle.vehicleId
          ?.toString()
          .toLowerCase()
          .includes(searchVehicleId.trim().toLowerCase())
      );
    }

    if (searchLicensePlate.trim()) {
      filtered = filtered.filter((vehicle) =>
        vehicle.licensePlate
          ?.toLowerCase()
          .includes(searchLicensePlate.trim().toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter(
        (vehicle) =>
          vehicle.vehicleStatus?.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    setFilteredVehicles(filtered);
  };

  const handleSearch = () => {
    filterVehicles();
  };

  const clearSearch = () => {
    setSearchVehicleId("");
    setSearchLicensePlate("");
    setStatusFilter("");
    setFilteredVehicles(assignedVehicles);
  };

  // Helper for modern badge styles
  const getStatusBadge = (status) => {
    const isActive = status === "Active";
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          isActive
            ? "bg-green-100 text-green-800 border border-green-200"
            : "bg-gray-100 text-gray-800 border border-gray-200"
        }`}
      >
        <span
          className={`w-1.5 h-1.5 mr-1.5 rounded-full ${
            isActive ? "bg-green-500" : "bg-gray-500"
          }`}
        ></span>
        {status}
      </span>
    );
  };

  return (
    // DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper - Receives padding from the sidebar's <main> element */}
      <div className="m-6 font-poppins text-slate-800">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 transition-colors mb-2 group"
              >
                <IoMdArrowRoundBack
                  size={20}
                  className="group-hover:-translate-x-1 transition-transform"
                />
                <span className="text-sm font-medium">Back</span>
              </button>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                Assigned History
              </h1>
              <p className="text-slate-500 mt-1 text-sm md:text-base">
                Track your current and past vehicle assignments.
              </p>
            </div>
          </div>

          {/* Filters Card */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 md:p-5">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <div className="p-1.5 bg-indigo-50 rounded-lg">
                <Filter className="h-4 w-4 text-indigo-600" />
              </div>
              <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wide">
                Filter Records
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search by Vehicle ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Vehicle ID / VIN
                </label>
                <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={searchVehicleId}
                    onChange={(e) => setSearchVehicleId(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="e.g. VIN-12345"
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Search by License Plate */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  License Plate
                </label>
                <div className="relative group">
                  <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    type="text"
                    value={searchLicensePlate}
                    onChange={(e) => setSearchLicensePlate(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="e.g. ABC-1234"
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Filter by Status */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </label>
                <div className="relative">
                  <Activity className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all appearance-none cursor-pointer text-slate-700"
                  >
                    <option value="">All Statuses</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-500 uppercase tracking-wider invisible hidden md:block">
                  Actions
                </label>
                <div className="flex gap-2 pt-6 md:pt-0">
                  <button
                    onClick={handleSearch}
                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 active:scale-95 transition-all shadow-sm hover:shadow-indigo-200 flex items-center justify-center gap-2"
                  >
                    <Search className="h-4 w-4" />
                    Search
                  </button>
                  <button
                    onClick={clearSearch}
                    className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    title="Clear filters"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="p-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
                    title="Refresh"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Results Section */}
          {assignmentsLoading || vehicleLoading ? (
            <div className="text-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-sm text-slate-600 font-medium">
                Loading assignments...
              </p>
            </div>
          ) : filteredVehicles.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-300">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">
                No vehicles found
              </h3>
              <p className="text-slate-500 text-sm">
                Try adjusting your search or filters.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile View: Cards */}
              <div className="grid grid-cols-1 md:hidden gap-4">
                {filteredVehicles.map((vehicle) => (
                  <div
                    key={vehicle.vehicleId}
                    className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 space-y-3 active:scale-[0.98] transition-transform"
                  >
                    <div className="flex justify-between items-start border-b border-slate-50 pb-3">
                      <div>
                        <p className="font-bold text-slate-800">
                          {vehicle.licensePlate}
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          {vehicle.vehicleId}
                        </p>
                      </div>
                      {getStatusBadge(vehicle.vehicleStatus)}
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-400 mb-0.5">
                          Assigned
                        </p>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-indigo-400" />
                          {vehicle.assignmentDate}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-400 mb-0.5">
                          Unassigned
                        </p>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {vehicle.unassignedDate}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleViewDetails(vehicle)}
                      className="w-full mt-2 py-2 bg-indigo-50 text-indigo-600 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <Eye className="h-4 w-4" />
                      View Details
                    </button>
                  </div>
                ))}
              </div>

              {/* Desktop View: Table */}
              <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200">
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Hash className="w-3.5 h-3.5" />
                          Vehicle ID / VIN
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          Assigned
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5" />
                          Unassigned
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5" />
                          License Plate
                        </div>
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredVehicles.map((vehicle) => (
                      <tr
                        key={vehicle.vehicleId}
                        className="hover:bg-slate-50/50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-slate-600 bg-slate-100 px-2 py-1 rounded">
                            {vehicle.vehicleId}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {vehicle.assignmentDate}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-500">
                          {vehicle.unassignedDate}
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-700">
                            {vehicle.licensePlate}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {getStatusBadge(vehicle.vehicleStatus)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleViewDetails(vehicle)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                          >
                            View Details
                            <Eye className="w-3.5 h-3.5" />
                          </button>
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

      {/* Details Modal */}
      {showDetailsModal && selectedAssignment && (
        <ViewAssignmentDetails
          assignment={selectedAssignment}
          onClose={handleCloseModal}
        />
      )}
    </DynamicTwoPaneSidebar>
  );
}

export default DriverAssignedHistory;
