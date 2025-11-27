import React, { useState, useEffect } from "react";
import api from "../../api/axios";
import { handleError, handleSuccess } from "./SwalAlert";

const EditAssignmentForm = ({ assignment, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    AssignmentId: assignment?.id || "",
    NewPlannedUnassignmentDate: assignment?.plannedUnassignmentDate
      ? new Date(assignment.plannedUnassignmentDate).toISOString().slice(0, 16)
      : "",
    RowVersion: assignment?.rowVersion || "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    try {
      const response = await api.patch(
        `https://localhost:7096/api/VehicleAssignment/update-assignment`,
        formData,
        {
          withCredentials: true,
        }
      );

      if (response.data.status) {
        handleSuccess("Assignment updated successfully!");
        onUpdate();
        onClose();
      } else {
        handleError(response.data.message || "Update failed");
      }
    } catch (err) {
      if (err.response?.data?.message) {
        handleError(err.response.data.message);
      } else {
        handleError("Server error. Try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 font-poppins">
              Edit Assignment
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 font-poppins">
            {/* Assignment Information */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold font-poppins mb-4">
                Assignment Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Read-only fields for display */}
                <div>
                  <label className="block text-gray-700 text-sm mb-1">
                    VIN
                  </label>
                  <input
                    type="text"
                    value={assignment?.vin || ""}
                    className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                    style={{ borderColor: "#4338CA" }}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm mb-1">
                    Vehicle
                  </label>
                  <input
                    type="text"
                    value={`${assignment?.vehicle?.vehicleName || ""} (${
                      assignment?.vehicle?.numberPlate || ""
                    })`}
                    className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                    style={{ borderColor: "#4338CA" }}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm mb-1">
                    Driver
                  </label>
                  <input
                    type="text"
                    value={`${assignment?.driver?.name || ""} ${
                      assignment?.driver?.surname || ""
                    }`}
                    className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                    style={{ borderColor: "#4338CA" }}
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm mb-1">
                    Assignment Date
                  </label>
                  <input
                    type="text"
                    value={
                      assignment?.assignmentDate
                        ? new Date(assignment.assignmentDate).toLocaleString()
                        : "N/A"
                    }
                    className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                    style={{ borderColor: "#4338CA" }}
                    readOnly
                  />
                </div>

                {/* Editable field */}
                <div>
                  <label className="block text-gray-700 text-sm mb-1">
                    Planned Unassignment Date
                  </label>
                  <input
                    type="datetime-local"
                    name="NewPlannedUnassignmentDate"
                    value={formData.NewPlannedUnassignmentDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2"
                    style={{ borderColor: "#4338CA" }}
                  />
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-4 rounded-lg bg-gray-500 text-white font-poppins hover:bg-gray-600 transition-colors duration-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#4338CA] to-[#EC3D24] text-white font-semibold hover:shadow-lg transition-all duration-200 disabled:opacity-50"
              >
                {loading ? "Updating..." : "Update Assignment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditAssignmentForm;
