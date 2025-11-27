import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { handleError, handleSuccess } from "../components/Common/SwalAlert";
import VehicleAssignmentsTable from "../components/Tables/VehicleAssignmentsTable";
import ViewAssignmentDetails from "../components/Common/ViewAssignmentDetails";
import EditAssignmentForm from "../components/Common/EditAssignmentForm";
import { useNavigate } from "react-router-dom";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function VehicleAssignment() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    VIN: "",
    DriverUserID: "",
    UnassignmentDate: "",
    Notes: "",
  });

  const [assignments, setAssignments] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [filteredVehicles, setFilteredVehicles] = useState([]);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [userRole, setUserRole] = useState("");
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const role = sessionStorage.getItem("role");
    setUserRole(role);
    fetchVehicles();
    fetchUsers(role);
    fetchAssignments();
  }, []);

  useEffect(() => {
    // Filter vehicles based on active assignments
    const activeVehicleVins = assignments
      .filter((assignment) => assignment.isActive)
      .map((assignment) => assignment.vin);

    const availableVehicles = vehicles.filter(
      (vehicle) =>
        !vehicle.isAssigned && !activeVehicleVins.includes(vehicle.vin)
    );
    setFilteredVehicles(availableVehicles);
  }, [assignments, vehicles]);

  useEffect(() => {
    // Filter users based on active assignments and active status
    const activeDriverIds = assignments
      .filter((assignment) => assignment.isActive)
      .map((assignment) => String(assignment.driverUserID));

    const availableUsers = users.filter(
      (user) => user.isActived && !activeDriverIds.includes(String(user.id))
    );
    setFilteredUsers(availableUsers);
  }, [assignments, users]);

  const fetchAssignments = async () => {
    try {
      const response = await api.get(
        "https://localhost:7096/api/VehicleAssignment/All-assignments",
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (response.data.status) {
        setAssignments(response.data.data || []);
      } else {
        handleError("Failed to fetch assignments");
      }
    } catch (error) {
      handleError("Error fetching assignments");
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await api.get(
        "https://localhost:7096/api/Vehicle/get-All-Vehicle",
        {
          withCredentials: true,
          validateStatus: () => true,
        }
      );
      if (response.data.status) {
        setVehicles(response.data.vehicles || []);
      } else {
        handleError("Failed to fetch vehicles");
      }
    } catch (error) {
      handleError("Error fetching vehicles");
    }
  };

  const fetchUsers = async (role) => {
    try {
      let response;
      if (role === "manager") {
        // Managers only see active drivers
        response = await api.get(
          "https://localhost:7096/api/Users/get-UsersByRole",
          {
            params: {
              role: "driver",
              includeInactive: false,
            },
            withCredentials: true,
            validateStatus: () => true,
          }
        );
      } else {
        // Admins see all active users
        response = await api.get(
          "https://localhost:7096/api/Users/get-AllUsers",
          {
            withCredentials: true,
            validateStatus: () => true,
          }
        );
      }
      if (response.data.status) {
        setUsers(response.data.users || []);
      } else {
        handleError("Failed to fetch users");
      }
    } catch (error) {
      handleError("Error fetching users");
    } finally {
      setFetchingData(false);
    }
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Basic validation
    const { VIN, DriverUserID, UnassignmentDate } = formData;
    if (!VIN || !DriverUserID) {
      handleError("Vehicle and Driver are required");
      return;
    }

    // --- START FIX ---

    // Your C# controller now gets the 'AssignedByUserID' from the token,
    // so we REMOVED the client-side 'sessionStorage' check.

    // We still need to create a payload to fix the data types.
    const payload = {
      ...formData,

      // FIX 1: Convert DriverUserID from string to number
      DriverUserID: parseInt(DriverUserID, 10),

      // FIX 2: Send 'null' instead of "" for the optional date
      UnassignmentDate: UnassignmentDate ? UnassignmentDate : null,

      // NOTE: We no longer send 'AssignedByUserID' from the client.
    };

    // --- END FIX ---

    setLoading(true);
    try {
      const response = await api.post(
        "https://localhost:7096/api/VehicleAssignment/Assign-vehicle",
        payload, // <-- Send the corrected 'payload' object
        {
          withCredentials: true,
        }
      );

      if (response.data.status) {
        handleSuccess("Vehicle assigned successfully!");
        setFormData({
          VIN: "",
          DriverUserID: "",
          UnassignmentDate: "",
          Notes: "",
        });
        // Refresh vehicles and assignments lists
        fetchVehicles();
        fetchAssignments();
      } else {
        handleError(response.data.message || "Assignment failed");
      }
    } catch (err) {
      // Check for the specific 400 Bad Request
      if (err.response?.status === 400 && err.response?.data?.errors) {
        // This will format the validation errors nicely
        const errors = Object.values(err.response.data.errors).flat();
        handleError(errors.join("\n"));
      } else if (err.response?.data?.message) {
        handleError(err.response.data.message);
      } else {
        handleError("Server error. Try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (assignment) => {
    setSelectedAssignment(assignment);
    setShowViewModal(true);
  };

  const handleEditDetails = (assignment) => {
    if (!assignment.isActive) {
      handleError("Inactive assignments cannot be modified or edited");
      return;
    }
    setSelectedAssignment(assignment);
    setShowEditModal(true);
  };

  const handleCloseModals = () => {
    setShowViewModal(false);
    setShowEditModal(false);
    setSelectedAssignment(null);
  };

  const handleAssignmentUpdate = () => {
    fetchAssignments();
    fetchVehicles();
  };

  if (fetchingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-200 via-indigo-100 to-indigo-200">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-indigo-600 border-t-red-600 mx-auto"></div>
            <div className="absolute inset-0 rounded-full blur-xl bg-indigo-300/30 animate-pulse"></div>
          </div>
          <p className="mt-6 text-lg font-medium text-gray-700">
            Loading data...
          </p>
        </div>
      </div>
    );
  }

  return (
    <DynamicTwoPaneSidebar initialRole={userRole}>
      <div className="m-1">
        <div className="max-w-7xl mx-auto w-full">
          <div className="space-y-8">
            {/* Page Header */}
            <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
                Vehicle Assignment Management
              </h1>
              <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
                This page allows you to assign vehicles to drivers and manage
                existing assignments. Use the form below to create new
                assignments, and view the table to see all current and past
                assignments. You can view detailed information, edit active
                assignments, or unassign vehicles as needed.
              </p>
            </div>

            {/* Assignment Form */}
            <div className="bg-gray-50 p-6 rounded-2xl shadow-lg backdrop-blur-xl">
              <h1 className="text-2xl font-bold text-blue-950 mb-6 font-poppins">
                Vehicle Assignment
              </h1>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Vehicle Selection */}
                <div className="flex flex-col">
                  <label className="text-sm font-medium text-foreground/80 font-poppins">
                    Select Vehicle
                  </label>
                  <select
                    name="VIN"
                    value={formData.VIN}
                    onChange={handleChange}
                    className="mt-1 px-4 py-2 rounded-lg border border-[#4338CA]/40 focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-poppins"
                  >
                    <option value="">Select a vehicle</option>
                    {filteredVehicles.map((vehicle) => (
                      <option key={vehicle.vin} value={vehicle.vin}>
                        {vehicle.vehicleName} - {vehicle.vin} (
                        {vehicle.numberPlate})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Driver Selection */}
                <div className="flex flex-col">
                  <label className="text-sm font-medium text-foreground/80 font-poppins">
                    Select Driver
                  </label>
                  <select
                    name="DriverUserID"
                    value={formData.DriverUserID}
                    onChange={handleChange}
                    className="mt-1 px-4 py-2 rounded-lg border border-[#4338CA]/40 focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-poppins"
                  >
                    <option value="">
                      {userRole === "manager"
                        ? "Select a driver"
                        : "Select a user"}
                    </option>
                    {filteredUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} {user.surname} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Planned Unassignment Date */}
                <div className="flex flex-col">
                  <label className="text-sm font-medium text-foreground/80 font-poppins">
                    Planned Unassignment Date (Optional)
                  </label>
                  <input
                    type="datetime-local"
                    name="UnassignmentDate"
                    value={formData.UnassignmentDate}
                    onChange={handleChange}
                    className="mt-1 px-4 py-2 rounded-lg border border-[#4338CA]/40 focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-poppins"
                  />
                </div>

                {/* Notes */}
                <div className="flex flex-col">
                  <label className="text-sm font-medium text-foreground/80 font-poppins">
                    Notes (Optional)
                  </label>
                  <textarea
                    name="Notes"
                    value={formData.Notes}
                    onChange={handleChange}
                    placeholder="Additional notes..."
                    rows={3}
                    className="mt-1 px-4 py-2 rounded-lg border border-[#4338CA]/40 focus:ring-2 focus:ring-indigo-400 outline-none text-sm font-poppins resize-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-3xl bg-gradient-to-br from-[#291be9] to-[#020483] text-white font-poppins hover:shadow-lg transition-all duration-200 disabled:opacity-50"
                >
                  {loading ? "Assigning..." : "Assign Vehicle"}
                </button>
              </form>
            </div>

            {/* Assignments Table */}
            <VehicleAssignmentsTable
              assignments={assignments}
              onViewDetails={handleViewDetails}
              onEditDetails={handleEditDetails}
              onUnassign={handleAssignmentUpdate}
            />

            {/* Modals */}
            {showViewModal && selectedAssignment && (
              <ViewAssignmentDetails
                assignment={selectedAssignment}
                onClose={handleCloseModals}
              />
            )}

            {showEditModal && selectedAssignment && (
              <EditAssignmentForm
                assignment={selectedAssignment}
                onClose={handleCloseModals}
                onUpdate={handleAssignmentUpdate}
              />
            )}
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
