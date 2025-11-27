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
} from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function TransponderList() {
  const navigate = useNavigate();
  const [transponders, setTransponders] = useState([]);
  const [filteredTransponders, setFilteredTransponders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchSerial, setSearchSerial] = useState("");
  const [sensorTypeFilter, setSensorTypeFilter] = useState("");

  useEffect(() => {
    fetchTransponders();
  }, []);

  useEffect(() => {
    filterTransponders();
  }, [transponders, searchSerial, sensorTypeFilter]);

  const fetchTransponders = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        `https://localhost:7096/api/Transponder/get-All-Transponders`,
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setTransponders(response.data.result || []);
      } else {
        setError(response.data.message || "Failed to fetch transponders");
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

  const searchTransponderBySerial = async (serial) => {
    if (!serial.trim()) return;

    setLoading(true);
    setError("");
    try {
      // Assuming there's a search endpoint, but since not provided, filter locally
      const filtered = transponders.filter((t) =>
        t.serialNumber?.toLowerCase().includes(serial.trim().toLowerCase())
      );
      setFilteredTransponders(filtered);
      handleSuccess("Transponder found");
    } catch (err) {
      setError("Failed to search transponder");
      handleError("Failed to search transponder");
      console.error(err);
      setFilteredTransponders([]);
    } finally {
      setLoading(false);
    }
  };

  const filterTransponders = () => {
    let filtered = transponders;

    if (searchSerial.trim()) {
      filtered = filtered.filter((transponder) =>
        transponder.serialNumber
          ?.toLowerCase()
          .includes(searchSerial.trim().toLowerCase())
      );
    }

    if (sensorTypeFilter) {
      filtered = filtered.filter(
        (transponder) =>
          transponder.sensorType?.toLowerCase() ===
          sensorTypeFilter.toLowerCase()
      );
    }

    setFilteredTransponders(filtered);
  };

  const handleSearch = () => {
    if (searchSerial.trim()) {
      searchTransponderBySerial(searchSerial.trim());
    } else {
      filterTransponders();
    }
  };

  const clearSearch = () => {
    setSearchSerial("");
    setSensorTypeFilter("");
    setFilteredTransponders(transponders);
  };

  const handleUpdateReading = async (serialNumber) => {
    const reading = prompt("Enter new reading:");
    if (reading !== null && !isNaN(reading)) {
      try {
        const response = await api.put(
          `https://localhost:7096/api/Transponder/update-reading?serialNumber=${serialNumber}&reading=${parseFloat(
            reading
          )}`,
          {},
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );
        if (response.status === 200) {
          handleSuccess("Reading updated successfully");
          fetchTransponders();
        } else {
          handleError("Failed to update reading");
        }
      } catch (error) {
        handleError("Failed to connect to server");
        console.error(error);
      }
    }
  };

  const handleDeleteTransponder = async (serialNumber) => {
    handleDelete().then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await api.delete(
            `https://localhost:7096/api/Transponder/delete-transponder?serialNumber=${serialNumber}`,
            {
              withCredentials: true,
              validateStatus: () => true,
            }
          );
          if (response.status === 200) {
            handleSuccess("Transponder deleted successfully");
            fetchTransponders();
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

  if (loading && transponders.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading transponders...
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
              Transponder Management
            </h1>
            <p className="text-blue-950 font-poppins">
              Manage and monitor all transponders in the system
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Search by Serial Number */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Search by Serial Number
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={searchSerial}
                    onChange={(e) => setSearchSerial(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="Enter Serial Number"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm font-poppins"
                  />
                </div>
              </div>

              {/* Filter by Sensor Type */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground/80 font-poppins">
                  Filter by Sensor Type
                </label>
                <select
                  value={sensorTypeFilter}
                  onChange={(e) => setSensorTypeFilter(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg bg-[#4338CA]/10 border border-[#4338CA] focus:border-[#47079b] focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-sm appearance-none cursor-pointer font-poppins"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`,
                    backgroundPosition: "right 0.5rem center",
                    backgroundRepeat: "no-repeat",
                    backgroundSize: "1.5em 1.5em",
                  }}
                >
                  <option value="">All Types</option>
                  <option value="Ultrasonic">Ultrasonic</option>
                  <option value="Radar">Radar</option>
                  <option value="Capacitive">Capacitive</option>
                  <option value="Resistive">Resistive</option>
                  <option value="Optical">Optical</option>
                  <option value="Magnetostrictive">Magnetostrictive</option>
                  <option value="Hydrostatic">Hydrostatic</option>
                  <option value="Float-based">Float-based</option>
                  <option value="TDR (Time Domain Reflectometry)">TDR</option>
                  <option value="Load Cell">Load Cell</option>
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
                    onClick={fetchTransponders}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center"
                    title="Refresh"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => navigate("/registerTransponder")}
                    className="px-4 py-2.5 rounded-full bg-gradient-to-br from-[#291be9] to-[#020483] text-gray-100 hover:bg-blue-300 transition-all duration-200 flex items-center justify-center"
                    title="Add Transponder"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Transponders Table Card */}
          <div className="rounded-2xl bg-gray-50 border-b-[#020483] border shadow-2xl shadow-indigo-950 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border/50 w-[95%]">
                <thead>
                  <tr className="bg-gradient-to-br from-[#291be9] to-[#020483] font-poppins text-gray-50">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Serial Number
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Sensor Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Last Fuel Reading
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                      Last Updated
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
                  {filteredTransponders.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                            <Search className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground font-medium">
                            {loading ? "Loading..." : "No transponders found"}
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTransponders.map((transponder) => (
                      <tr
                        key={transponder.serialNumber}
                        className="hover:bg-muted/30 transition-colors duration-150"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-sans font-medium text-foreground ">
                            {transponder.serialNumber}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-poppins text-foreground">
                            {transponder.sensorType}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-foreground/80 font-poppins">
                            {transponder.lastFuelReading || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-foreground/80 font-poppins">
                            {transponder.lastUpdated
                              ? new Date(
                                  transponder.lastUpdated
                                ).toLocaleDateString()
                              : "N/A"}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-poppins">
                          <Badge
                            variant={
                              transponder.isLinked ? "success" : "destructive"
                            }
                          >
                            {transponder.isLinked ? "Yes" : "No"}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() =>
                                handleUpdateReading(transponder.serialNumber)
                              }
                              className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 hover:scale-110 active:scale-95"
                              title="Update Reading"
                            >
                              <Edit className="h-4 w-4 text-[#4338CA]" />
                            </button>
                            <button
                              onClick={() =>
                                handleDeleteTransponder(
                                  transponder.serialNumber
                                )
                              }
                              className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 hover:scale-110 active:scale-95"
                              title="Delete Transponder"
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

            {/* Footer */}
            <div className="px-6 py-4 bg-muted/30 border-t border-border/50">
              <p className="text-sm text-muted-foreground text-blue-950 font-semibold">
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {filteredTransponders.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {transponders.length}
                </span>{" "}
                transponders
              </p>
            </div>
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
