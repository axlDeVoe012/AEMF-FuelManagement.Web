import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  handleError,
  handleSuccess,
  handleDelete,
} from "../components/Common/SwalAlert";
import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import { Badge } from "../components/ui/badge";
import { Search, Filter, Eye, Edit, Trash2, X, RefreshCw } from "lucide-react";
import useVehiclesLive from "../hooks/useVehiclesLive";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function VehicleList() {
  const navigate = useNavigate();
  const { vehicles, loading, error } = useVehiclesLive();
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [searchVIN, setSearchVIN] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    filterVehicles();
  }, [vehicles, searchVIN, statusFilter, typeFilter, categoryFilter]);

  const filterVehicles = useCallback(() => {
    let filtered = vehicles;

    if (searchVIN.trim()) {
      filtered = filtered.filter((vehicle) =>
        vehicle.vin?.toLowerCase().includes(searchVIN.trim().toLowerCase())
      );
    }

    if (statusFilter) {
      filtered = filtered.filter((vehicle) => vehicle.status === statusFilter);
    }

    if (typeFilter) {
      filtered = filtered.filter(
        (vehicle) => vehicle.vehicleType === typeFilter
      );
    }

    if (categoryFilter) {
      filtered = filtered.filter(
        (vehicle) => vehicle.category === categoryFilter
      );
    }

    setFilteredVehicles(filtered);
  }, [vehicles, searchVIN, statusFilter, typeFilter, categoryFilter]);

  const handleSearch = () => {
    filterVehicles();
  };

  const clearSearch = () => {
    setSearchVIN("");
    setStatusFilter("");
    setTypeFilter("");
    setCategoryFilter("");
    setFilteredVehicles(vehicles);
  };

  const getStatusBadgeVariant = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "success";
      case "idle":
        return "destructive";
      case "maintenance":
        return "warning";
      default:
        return "default";
    }
  };

  const getTypeLabel = (type) => {
    return type || "N/A";
  };

  const handleDeleteVehicle = async (vin) => {
    handleDelete().then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api.delete(
            `https://localhost:7096/api/Vehicle/delete-Vehicle?vin=${vin}`,
            {
              withCredentials: true,
              validateStatus: () => true,
            }
          );
          if (response.data.status) {
            handleSuccess(response.data.message);
          } else {
            handleError(response.data.message || "Deletion failed");
          }
        } catch (error) {
          handleError("Failed to connect to server");
          console.error(error);
        }
      }
    });
  };

  if (loading && vehicles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading vehicles...
          </p>
        </div>
      </div>
    );
  }

  const storedRole = sessionStorage.getItem("role");

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-1">
        <div className="max-w-7xl mx-auto w-full">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Vehicle Management
            </h1>
            <p className="text-blue-950 font-poppins">
              Manage and monitor all vehicles in the system
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm">
              <p className="text-sm text-destructive font-medium">{error}</p>
            </div>
          )}

          {/* Filters Card */}
          <div className="mb-6 p-6 rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950 w-full">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-5 w-5 text-blue-950" />
              <h2 className="text-lg font-semibold text-blue-950 font-poppins">
                Filters & Search
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
              {/* Search by VIN */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Search by VIN
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchVIN}
                    onChange={(e) => setSearchVIN(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Enter VIN"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                  />
                </div>
              </div>

              {/* Filter by Status */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Filter by Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundPosition: "right 0.5rem center",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "1.5em 1.5em",
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Idle">Idle</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>

              {/* Filter by Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Filter by Type
                </label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundPosition: "right 0.5rem center",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "1.5em 1.5em",
                  }}
                >
                  <option value="">All Types</option>
                  <option value="Car">Car</option>
                  <option value="Bus">Bus</option>
                  <option value="Truck">Truck</option>
                  <option value="Motorcycle">Motorcycle</option>
                  <option value="Dump Truck">Dump Truck</option>
                  <option value="Tipper Truck">Tipper Truck</option>
                  <option value="Water Bowser">Water Bowser</option>
                  <option value="Fuel Truck">Fuel Truck</option>
                  <option value="Excavator">Excavator</option>
                  <option value="Front-End Loader">Front-End Loader</option>
                  <option value="Bulldozer">Bulldozer</option>
                  <option value="Grader">Grader</option>
                  <option value="Haul Truck">Haul Truck</option>
                  <option value="Forklift">Forklift</option>
                  <option value="Crane Truck">Crane Truck</option>
                  <option value="Utility Vehicle (Bakkie)">
                    Utility Vehicle (Bakkie)
                  </option>
                  <option value="Tractor">Tractor</option>
                  <option value="Scraper">Scraper</option>
                  <option value="Drill Rig">Drill Rig</option>
                  <option value="Shotcrete Machine">Shotcrete Machine</option>
                  <option value="Concrete Mixer Truck">
                    Concrete Mixer Truck
                  </option>
                  <option value="Service Vehicle">Service Vehicle</option>
                  <option value="Personnel Transport Vehicle">
                    Personnel Transport Vehicle
                  </option>
                  <option value="Ambulance">Ambulance</option>
                  <option value="Fire Truck">Fire Truck</option>
                </select>
              </div>

              {/* Filter by Category */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Filter by Category
                </label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundPosition: "right 0.5rem center",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "1.5em 1.5em",
                  }}
                >
                  <option value="">All Categories</option>
                  <option value="Heavy">Heavy Duty</option>
                  <option value="Light">Light Duty</option>
                  <option value="Medium">Medium Duty</option>
                </select>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 block font-poppins">
                  Actions
                </label>
                <div className="flex gap-2">
                  <button
                    onClick={handleSearch}
                    className="flex-1 px-4 py-2.5 rounded-3xl bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:shadow-lg hover:scale-105 active:scale-100 transition-all duration-200 flex items-center justify-center gap-2 font-poppins"
                  >
                    <Search className="h-4 w-4 text-white" />
                    Search
                  </button>
                  <button
                    onClick={clearSearch}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center"
                    title="Clear filters"
                  >
                    <X className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center"
                    title="Refresh"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Vehicles Table Card */}
          <div className="rounded-2xl bg-gray-50 border-b-[#020483] border shadow-2xl shadow-indigo-950 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border/50 w-[95%]">
                <thead>
                  <tr className="bg-gradient-to-br from-[#291be9] to-[#020483] font-poppins text-gray-50">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      VIN
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Plate
                    </th>

                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden xl:table-cell">
                      Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden 2xl:table-cell">
                      Cat
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {filteredVehicles.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                            <Search className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground font-medium">
                            {loading ? "Loading..." : "No vehicles found"}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredVehicles.map((vehicle, index) => (
                      <tr
                        key={vehicle.vin || index}
                        className="hover:bg-muted/30 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-sans font-medium text-foreground ">
                            {vehicle.vin}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-poppins text-foreground">
                            {vehicle.vehicleName}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-foreground/80 font-poppins">
                            {vehicle.numberPlate}
                          </span>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                          <span className="text-sm text-foreground/80 font-poppins">
                            {getTypeLabel(vehicle.vehicleType)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap hidden 2xl:table-cell">
                          <span className="text-sm text-foreground/80 font-poppins">
                            {vehicle.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-poppins">
                          <Badge
                            variant={getStatusBadgeVariant(vehicle.status)}
                          >
                            {vehicle.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                navigate(`/vehicle/${vehicle.vin}`)
                              }
                              className="p-2 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-all duration-200 hover:scale-110 active:scale-95"
                              title="View Vehicle"
                            >
                              <Eye className="h-4 w-4 text-[#EC3D24]" />
                            </button>
                            {storedRole === "admin" && (
                              <>
                                <button
                                  onClick={() =>
                                    navigate(
                                      `/admin/editvehicle/${vehicle.vin}`
                                    )
                                  }
                                  className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                  title="Edit Vehicle"
                                >
                                  <Edit className="h-4 w-4 text-[#4338CA]" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteVehicle(vehicle.vin)
                                  }
                                  className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 hover:scale-110 active:scale-95"
                                  title="Delete Vehicle"
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-muted/30 border-t border-border/50">
              <p className="text-sm text-muted-foreground text-blue-950 font-semibold">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {filteredVehicles.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {vehicles.length}
                </span>{" "}
                vehicles
              </p>
            </div>
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
