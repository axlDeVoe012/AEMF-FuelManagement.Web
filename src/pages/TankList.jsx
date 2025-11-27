import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import {
  handleError,
  handleSuccess,
  handleDelete,
} from "../components/Common/SwalAlert";
import { Badge } from "../components/ui/badge";
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  X,
  Plus,
  Link,
  Unlink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function TankList() {
  const navigate = useNavigate();
  const [tanks, setTanks] = useState([]);
  const [filteredTanks, setFilteredTanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTankId, setSearchTankId] = useState("");
  const [tankTypeFilter, setTankTypeFilter] = useState("");
  const [fuelTypeFilter, setFuelTypeFilter] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [unlinkedTransponders, setUnlinkedTransponders] = useState([]);
  const [allTransponders, setAllTransponders] = useState([]);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [selectedTankId, setSelectedTankId] = useState(null);
  const [selectedTransponder, setSelectedTransponder] = useState("");

  useEffect(() => {
    fetchTanks();
    fetchUnlinkedTransponders();
    fetchAllTransponders();
  }, []);

  useEffect(() => {
    filterTanks();
  }, [tanks, searchTankId, tankTypeFilter, fuelTypeFilter]);

  const fetchTanks = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `https://localhost:7096/api/Tank/GetAll-Tanks`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setTanks(response.data.result || []);
      } else {
        setError(response.data.message || "Failed to fetch tanks");
        handleError(response.data.message);
      }
    } catch (err) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const searchTankById = async (tankId) => {
    if (!tankId.trim()) return;

    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `https://localhost:7096/api/Tank/GetTankBy?tankId=${tankId}`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setFilteredTanks([response.data.result]);
        handleSuccess("Tank found");
      } else {
        setError(response.data.message || "Tank not found");
        handleError(response.data.message);
        setFilteredTanks([]);
      }
    } catch (err) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
      console.error(err);
      setFilteredTanks([]);
    } finally {
      setLoading(false);
    }
  };

  const filterTanks = () => {
    let filtered = tanks;

    if (searchTankId.trim()) {
      filtered = filtered.filter((tank) =>
        tank.tankID
          ?.toString()
          .toLocaleUpperCase()
          .includes(searchTankId.trim().toLocaleUpperCase())
      );
    }

    if (tankTypeFilter) {
      filtered = filtered.filter(
        (tank) => tank.tankType?.toLowerCase() === tankTypeFilter.toLowerCase()
      );
    }

    if (fuelTypeFilter) {
      filtered = filtered.filter(
        (tank) => tank.fuelType?.toLowerCase() === fuelTypeFilter.toLowerCase()
      );
    }

    setFilteredTanks(filtered);
    setCurrentPage(1);
  };

  const handleSearch = () => {
    if (searchTankId.trim()) {
      searchTankById(searchTankId.trim());
    } else {
      filterTanks();
    }
  };

  const clearSearch = () => {
    setSearchTankId("");
    setTankTypeFilter("");
    setFuelTypeFilter("");
    setFilteredTanks(tanks);
    setCurrentPage(1);
  };

  const fetchUnlinkedTransponders = async () => {
    try {
      const response = await api.get(
        `https://localhost:7096/api/Transponder/Get-UnlinkedTransponder`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (response.data.status) {
        setUnlinkedTransponders(response.data.result);
      } else {
        console.error("Failed to fetch unlinked transponders");
      }
    } catch (error) {
      console.error("Failed to fetch unlinked transponders", error);
    }
  };

  const fetchAllTransponders = async () => {
    try {
      const response = await api.get(`Transponder/get-All-Transponders`, {
        withCredentials: true,
        validateStatus: () => true,
      });
      if (response.data.status) {
        setAllTransponders(response.data.result);
      } else {
        console.error("Failed to fetch all transponders");
      }
    } catch (error) {
      console.error("Failed to fetch all transponders", error);
    }
  };

  const handleLinkTransponder = async (tankId) => {
    setSelectedTankId(tankId);
    setShowLinkModal(true);
  };

  const handleLinkTransponderSubmit = async () => {
    if (!selectedTransponder) {
      handleError("Please select a transponder");
      return;
    }

    try {
      const response = await api.put(
        `https://localhost:7096/api/Tank/link-TransponderToTank?tankId=${selectedTankId}&serialNumber=${selectedTransponder}`,
        {},
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (response.data.status) {
        handleSuccess(response.data.message);
        fetchTanks();
        fetchUnlinkedTransponders();
        setShowLinkModal(false);
        setSelectedTransponder("");
      } else {
        handleError(response.data.message);
      }
    } catch (error) {
      handleError("Failed to connect to server");
      console.error(error);
    }
  };

  const handleUnlinkTransponder = async (tankId) => {
    try {
      const response = await api.put(
        `https://localhost:7096/api/Tank/unlink-transponder-fromTank?tankId=${tankId}`,
        {},
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (response.data.status) {
        handleSuccess(response.data.message);
        fetchTanks();
        fetchUnlinkedTransponders();
      } else {
        handleError(response.data.message);
      }
    } catch (error) {
      handleError("Failed to connect to server");
      console.error(error);
    }
  };

  const handleDeleteTank = async (tankId) => {
    handleDelete().then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api.delete(
            `https://localhost:7096/api/Tank/delete-tank?tankId=${tankId}`,
            {
              withCredentials: true,
              validateStatus: () => true,
            }
          );
          if (response.data.status) {
            handleSuccess(response.data.message);
            fetchTanks();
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

  if (loading && tanks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading tanks...
          </p>
        </div>
      </div>
    );
  }

  const storedRole = sessionStorage.getItem("role");

  const totalPages = Math.ceil(filteredTanks.length / pageSize);
  const paginatedTanks = filteredTanks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <DynamicTwoPaneSidebar>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
            Tank Management
          </h1>
          <p className="text-blue-950 font-poppins">
            Manage and monitor all tanks in the system
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm">
            <p className="text-sm text-destructive font-medium">{error}</p>
          </div>
        )}

        {/* Filters Card */}
        <div className="mb-6 p-6 rounded-2xl bg-gray-50 backdrop-blur-xl shadow-lg shadow-indigo-950">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="h-5 w-5 text-blue-950" />
            <h2 className="text-lg font-semibold text-blue-950 font-poppins">
              Filters & Search
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search by Tank ID */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 font-poppins">
                Search by Tank ID
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchTankId}
                  onChange={(e) => setSearchTankId(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  placeholder="Enter Tank ID"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                />
              </div>
            </div>

            {/* Filter by Tank Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 font-poppins">
                Filter by Tank Type
              </label>
              <select
                value={tankTypeFilter}
                onChange={(e) => setTankTypeFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
              >
                <option value="">All Types</option>
                <option value="STATIONARY PETROL">STATIONARY PETROL</option>
                <option value="STATIONARY DIESEL">STATIONARY DIESEL</option>
                <option value="TRAILER PETROL">TRAILER PETROL</option>
                <option value="TRAILER DIESEL">TRAILER DIESEL</option>
              </select>
            </div>

            {/* Filter by Fuel Type */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground/80 font-poppins">
                Filter by Fuel Type
              </label>
              <select
                value={fuelTypeFilter}
                onChange={(e) => setFuelTypeFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                  backgroundPosition: "right 0.5rem center",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "1.5em 1.5em",
                }}
              >
                <option value="">All Fuels</option>
                <option value="Diesel">Diesel</option>
                <option value="Petrol">Petrol</option>
                <option value="Kerosene">Kerosene</option>
                <option value="LPG">LPG</option>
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
                  className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center font-poppins"
                  title="Clear filters"
                >
                  <X className="h-5 w-5" />
                </button>
                <button
                  onClick={fetchTanks}
                  className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center "
                  title="Refresh"
                >
                  <RefreshCw className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigate("/add-tank")}
                  className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center"
                  title="Add Tank"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tanks Table Card */}
        <div className="rounded-2xl bg-gray-50 border-b-[#020483] border shadow-2xl shadow-indigo-950 overflow-hidden">
          <table className="min-w-full divide-y divide-border/50">
            <thead>
              <tr className="bg-gradient-to-br from-[#291be9] to-[#020483] font-poppins text-gray-50">
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Tank ID
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Tank Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Fuel Type
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden lg:table-cell">
                  Capacity
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden xl:table-cell">
                  Daily Consumption
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider hidden xl:table-cell">
                  Transponder
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Linked
                </th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/30">
              {paginatedTanks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                        <Search className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <p className="text-muted-foreground font-medium">
                        {loading ? "Loading..." : "No tanks found"}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedTanks.map((tank) => (
                  <tr
                    key={tank.tankID}
                    className="hover:bg-muted/30 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-sans font-medium text-foreground ">
                        {tank.tankID}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-poppins text-foreground">
                        {tank.location}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {tank.tankType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {tank.fuelType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden lg:table-cell">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {tank.capacity} L
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {tank.dailyConsumption} L
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap hidden xl:table-cell">
                      <span className="text-sm text-foreground/80 font-poppins">
                        {tank.transponder?.serialNumber || "N/A"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-poppins">
                      <Badge
                        variant={
                          tank.transponder?.isLinked ? "success" : "destructive"
                        }
                      >
                        {tank.transponder?.isLinked ? "Linked" : "Not Linked"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => navigate(`/view-tank/${tank.tankID}`)}
                          className="p-2 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="View Tank"
                        >
                          <Eye className="h-4 w-4 text-[#EC3D24]" />
                        </button>
                        <button
                          onClick={() => navigate(`/edit-tank/${tank.tankID}`)}
                          className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="Edit Tank"
                        >
                          <Edit className="h-4 w-4 text-[#4338CA]" />
                        </button>
                        {tank.transponder?.isLinked ? (
                          <button
                            onClick={() => handleUnlinkTransponder(tank.tankID)}
                            className="p-2 rounded-lg bg-warning/10 text-warning hover:bg-warning/20 transition-all duration-200 hover:scale-110 active:scale-95"
                            title="Unlink Transponder"
                          >
                            <Unlink className="h-4 w-4 text-yellow-500" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleLinkTransponder(tank.tankID)}
                            className="p-2 rounded-lg bg-info/10 text-info hover:bg-info/20 transition-all duration-200 hover:scale-110 active:scale-95"
                            title="Link Transponder"
                          >
                            <Link className="h-4 w-4 text-blue-500" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteTank(tank.tankID)}
                          className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="Delete Tank"
                        >
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-muted/30 border-t border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm text-muted-foreground text-blue-950 font-semibold">
            Showing {paginatedTanks.length} of {filteredTanks.length} tanks
            (Total: {tanks.length})
          </p>
        </div>

        {/* Link Transponder Modal */}
        {showLinkModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-blue-950 font-poppins">
                  Link Transponder to Tank
                </h3>
                <button
                  onClick={() => setShowLinkModal(false)}
                  className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground/80 font-poppins block mb-2">
                    Select Unlinked Transponder
                  </label>
                  <select
                    value={selectedTransponder}
                    onChange={(e) => setSelectedTransponder(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                      backgroundPosition: "right 0.5rem center",
                      backgroundRepeat: "no-repeat",
                      backgroundSize: "1.5em 1.5em",
                    }}
                  >
                    <option value="">Select a transponder</option>
                    {unlinkedTransponders.map((transponder) => (
                      <option
                        key={transponder.transponderID}
                        value={transponder.serialNumber}
                      >
                        {transponder.serialNumber} -{" "}
                        {transponder.transponderType}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowLinkModal(false)}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all duration-200 font-poppins"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLinkTransponderSubmit}
                    className="flex-1 px-4 py-2.5 rounded-lg bg-gradient-to-br from-[#291be9] to-[#020483] text-white hover:shadow-lg transition-all duration-200 font-poppins"
                  >
                    Link Transponder
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DynamicTwoPaneSidebar>
  );
}
