import React from "react";
import { Badge } from "../../components/ui/badge";
import { Eye, Edit, UserX } from "lucide-react";
import { handleError, handleSuccess } from "../../components/Common/SwalAlert";
import api from "../../api/axios";

const VehicleAssignmentsTable = ({
  assignments,
  onViewDetails,
  onEditDetails,
  onUnassign,
}) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadgeVariant = (isActive, isExpired) => {
    if (isExpired) {
      return "destructive";
    }
    return isActive ? "success" : "secondary";
  };

  const getStatusText = (isActive, isExpired) => {
    if (isExpired) {
      return "Expired";
    }
    return isActive ? "Active" : "Inactive";
  };

  const handleUnassign = async (assignment) => {
    if (!assignment.isActive) {
      handleError("Cannot unassign inactive assignments");
      return;
    }

    try {
      const response = await api.patch(
        "https://localhost:7096/api/VehicleAssignment/Unassign-vehicle",
        {
          AssignmentId: assignment.id,
          RowVersion: assignment.rowVersion,
        },
        {
          withCredentials: true,
        }
      );

      if (response.data.status) {
        handleSuccess("Vehicle unassigned successfully!");
        if (onUnassign) {
          onUnassign();
        }
      } else {
        handleError(response.data.message || "Failed to unassign vehicle");
      }
    } catch (err) {
      if (err.response?.data?.message) {
        handleError(err.response.data.message);
      } else {
        handleError("Server error. Try again later.");
      }
    }
  };

  return (
    <div className="rounded-2xl bg-gray-50 border-b-[#020483] border shadow-2xl shadow-indigo-950 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-border/50 w-[95%]">
          <thead>
            <tr className="bg-gradient-to-br from-[#291be9] to-[#020483] font-poppins text-gray-50">
              <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                VIN
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                Vehicle
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                Driver
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-foreground/70 uppercase tracking-wider">
                Assignment Date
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
            {assignments.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                      <Eye className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground font-medium">
                      No assignments found
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              assignments.map((assignment) => (
                <tr
                  key={assignment.id}
                  className="hover:bg-muted/30 transition-colors duration-150"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-sans font-medium text-foreground">
                      {assignment.vin}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-poppins text-foreground">
                      {assignment.vehicle.vehicleName} (
                      {assignment.vehicle.numberPlate})
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-foreground/80 font-poppins">
                      {assignment.driver.name} {assignment.driver.surname}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-foreground/80 font-poppins">
                      {formatDate(assignment.assignmentDate)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-poppins">
                    <Badge
                      variant={getStatusBadgeVariant(
                        assignment.isActive,
                        assignment.isExpired
                      )}
                    >
                      {getStatusText(assignment.isActive, assignment.isExpired)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onViewDetails(assignment)}
                        className="p-2 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="View Assignment"
                      >
                        <Eye className="h-4 w-4 text-[#EC3D24]" />
                      </button>
                      <button
                        onClick={() => onEditDetails(assignment)}
                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-all duration-200 hover:scale-110 active:scale-95"
                        title="Edit Assignment"
                      >
                        <Edit className="h-4 w-4 text-[#4338CA]" />
                      </button>
                      {assignment.isActive && (
                        <button
                          onClick={() => handleUnassign(assignment)}
                          className="p-2 rounded-lg bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 hover:scale-110 active:scale-95"
                          title="Unassign Vehicle"
                        >
                          <UserX className="h-4 w-4 text-red-600" />
                        </button>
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
            {assignments.length}
          </span>{" "}
          assignments
        </p>
      </div>
    </div>
  );
};

export default VehicleAssignmentsTable;
