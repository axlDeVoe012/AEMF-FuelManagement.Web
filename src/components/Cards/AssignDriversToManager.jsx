import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DynamicTwoPaneSidebar } from "../../components/Common/Sidebar/DynamicTwoPaneSidebar.jsx"; // NEW DYNAMIC IMPORT
import api from "../../api/axios";
import { handleError, handleSuccess } from "../Common/SwalAlert";
import AssignedDriversPanel from "./AssignedDriversPanel";

export default function AssignDriversToManager() {
  const navigate = useNavigate();
  const storedRole = sessionStorage.getItem("role") || "admin"; // Defaults to admin if session is missing

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // DynamicTwoPaneSidebar handles these layout elements.

  const [managers, setManagers] = useState([]);
  const [unassignedDrivers, setUnassignedDrivers] = useState([]);
  const [assignedDrivers, setAssignedDrivers] = useState([]);
  const [selectedManager, setSelectedManager] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const driverEmail = sessionStorage.getItem("email"); // Assuming admin/manager email is needed for API

  useEffect(() => {
    fetchManagers();
  }, []);

  const fetchManagers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/users/get-UsersByRole", {
        params: { role: "manager" },
        withCredentials: true,
        validateStatus: () => true,
      });

      if (response.data.status) {
        setManagers(response.data.users || []);
      } else {
        setError(response.data.message || "Failed to fetch managers");
        handleError(response.data.message || "Failed to fetch managers");
      }
    } catch (error) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const fetchUnassignedDrivers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get(
        "/managerassignment/get-unassigned-drivers",
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        setUnassignedDrivers(response.data.users || []);
      } else {
        setError(response.data.message || "Failed to fetch drivers");
        handleError(response.data.message || "Failed to fetch drivers");
      }
    } catch (error) {
      setError("Failed to connect to server");
      handleError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignedDrivers = async (managerId) => {
    try {
      const res = await api.get("/ManagerAssignment/getAll-DriverbyManagerID", {
        params: { managerId },
        withCredentials: true,
        validateStatus: () => true,
      });
      if (res.data.status) {
        setAssignedDrivers(res.data.users || []);
      } else {
        setAssignedDrivers([]);
      }
    } catch (error) {
      setAssignedDrivers([]);
    }
  };

  const handleManagerChange = (e) => {
    const managerId = e.target.value;
    setSelectedManager(managerId);
    if (managerId) {
      fetchUnassignedDrivers();
      fetchAssignedDrivers(managerId);
    } else {
      setUnassignedDrivers([]);
      setAssignedDrivers([]);
    }
  };

  const handleDriverAssignment = async (driverId, isChecked) => {
    if (!selectedManager || !isChecked) return;

    try {
      const response = await api.post(
        "/managerassignment/assign",
        {
          managerID: parseInt(selectedManager),
          employeeID: driverId,
        },
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );

      if (response.data.status) {
        handleSuccess("Driver assigned successfully");
        setUnassignedDrivers((prev) => prev.filter((d) => d.id !== driverId));
        fetchAssignedDrivers(selectedManager);
      } else {
        handleError(response.data.message || "Failed to assign driver");
      }
    } catch (error) {
      handleError("Failed to assign driver");
    }
  };

  const handleDeassign = async (employeeID) => {
    try {
      const response = await api.delete("/managerassignment/deassign-driver", {
        params: {
          managerId: parseInt(selectedManager),
          employeeId: employeeID,
        },
        withCredentials: true,
        validateStatus: () => true,
      });

      if (response.data.status) {
        handleSuccess("Driver deassigned successfully");
        fetchUnassignedDrivers();
        fetchAssignedDrivers(selectedManager);
      } else {
        handleError(response.data.message || "Failed to deassign driver");
      }
    } catch (error) {
      handleError("Failed to deassign driver");
    }
  };

  return (
    // DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper - Receives dynamic padding from the sidebar's <main> element */}
      <div className="w-full bg-gray-100 min-h-screen py-8 font-poppins">
        <div className="max-w-6xl mx-auto px-4 lg:px-0 space-y-8">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate("/admin/managers")}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          </div>

          {/* Page Header */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950/20 border border-indigo-50">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Assign Drivers to Manager
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page allows you to assign drivers to managers. Select a
              manager from the list below and assign unassigned drivers to them.
              You can also view and manage currently assigned drivers. All
              changes are saved automatically.
            </p>
          </div>

          {/* Assignment Form Container */}
          <div className="bg-white p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            {/* Manager Selection */}
            <div className="mb-8 border-b border-gray-200 pb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Manager
              </label>
              {managers.length === 0 && !loading ? (
                <div className="w-full border border-gray-200 rounded-lg px-3 py-2 bg-gray-50">
                  <p className="text-sm text-gray-500">
                    No managers currently available
                  </p>
                </div>
              ) : (
                <select
                  value={selectedManager}
                  onChange={handleManagerChange}
                  className="w-full border border-indigo-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-700"
                  disabled={loading}
                >
                  <option value="">Select a Manager</option>
                  {managers.map((manager) => (
                    <option key={manager.id} value={manager.id}>
                      {manager.name} {manager.surname} (ID: {manager.id})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Assignment Panels */}
            {selectedManager && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* 1. Unassigned Drivers List */}
                <div>
                  <h2 className="text-xl font-semibold mb-4 text-indigo-900">
                    Unassigned Drivers ({unassignedDrivers.length})
                  </h2>
                  {loading ? (
                    <div className="flex items-center justify-center py-10">
                      <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-red-600"></div>
                      <span className="ml-3 text-sm text-gray-500">
                        Loading drivers...
                      </span>
                    </div>
                  ) : (
                    <div className="max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4 bg-gray-50">
                      {unassignedDrivers.length === 0 ? (
                        <div className="text-center text-gray-500 py-10">
                          <p className="mb-2">
                            No unassigned drivers available.
                          </p>
                        </div>
                      ) : (
                        unassignedDrivers.map((driver) => (
                          <div
                            key={driver.id}
                            className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0"
                          >
                            <div className="flex items-center space-x-3">
                              <input
                                type="checkbox"
                                // Driver IDs are strings/numbers, ensuring correct type for comparison
                                onChange={(e) =>
                                  handleDriverAssignment(
                                    driver.id,
                                    e.target.checked
                                  )
                                }
                                className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                              />
                              <div>
                                <p className="font-medium text-gray-800">
                                  {driver.name} {driver.surname}
                                </p>
                                <p className="text-xs text-gray-500">
                                  ID: {driver.id} | Email: {driver.email}
                                </p>
                              </div>
                            </div>
                            <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-1 rounded-full">
                              Assign
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Assigned Drivers Panel */}
                <div>
                  <h2 className="text-xl font-semibold mb-4 text-indigo-900">
                    Currently Assigned ({assignedDrivers.length})
                  </h2>
                  <AssignedDriversPanel
                    assignedDrivers={assignedDrivers}
                    loading={false}
                    onDeassign={handleDeassign}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
