import React from "react";
import {
  Calendar,
  Clock,
  User,
  Truck,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  X,
  UserCheck,
  Car,
  Fuel,
  Activity,
  Wrench,
} from "lucide-react";

const ViewAssignmentDetails = ({ assignment, onClose }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  const getStatusBadge = (isActive, isExpired) => {
    if (isExpired) {
      return (
        <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium bg-red-100 text-red-800 rounded-full">
          <AlertCircle className="w-4 h-4" />
          Expired
        </div>
      );
    }
    return isActive ? (
      <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium bg-green-100 text-green-800 rounded-full">
        <CheckCircle className="w-4 h-4" />
        Active
      </div>
    ) : (
      <div className="flex items-center gap-2 px-3 py-1 text-sm font-medium bg-gray-100 text-gray-800 rounded-full">
        <XCircle className="w-4 h-4" />
        Inactive
      </div>
    );
  };

  if (!assignment) return null;

  return (
    <div className="fixed inset-0 bg-gray-100 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 font-poppins">
              Assignment Details
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-poppins text-gray-900">
              {/* Assignment Information */}
              <div>
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#4338CA]" />
                  Assignment Information
                </h2>
                <p>
                  <span className="font-semibold">Assignment ID:</span>{" "}
                  {assignment.id}
                </p>
                <p>
                  <span className="font-semibold">VIN:</span> {assignment.vin}
                </p>
                <p>
                  <span className="font-semibold">Status:</span>{" "}
                  {getStatusBadge(assignment.isActive, assignment.isExpired)}
                </p>
                <p>
                  <span className="font-semibold">Assignment Date:</span>{" "}
                  {formatDate(assignment.assignmentDate)}
                </p>
                <p>
                  <span className="font-semibold">Planned Unassignment:</span>{" "}
                  {formatDate(assignment.plannedUnassignmentDate)}
                </p>
                <p>
                  <span className="font-semibold">Actual Unassignment:</span>{" "}
                  {formatDate(assignment.actualUnassignmentDate)}
                </p>
              </div>

              {/* Notes */}
              <div>
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-[#EC3D24]" />
                  Notes
                </h2>
                <p className="whitespace-pre-wrap">
                  {assignment.notes || "No notes available"}
                </p>
              </div>

              {/* Vehicle Details */}
              <div>
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <Car className="h-5 w-5 text-[#4338CA]" />
                  Vehicle Details
                </h2>
                <p>
                  <span className="font-semibold">Name:</span>{" "}
                  {assignment.vehicle.vehicleName}
                </p>
                <p>
                  <span className="font-semibold">Number Plate:</span>{" "}
                  {assignment.vehicle.numberPlate}
                </p>
                <p>
                  <span className="font-semibold">Type:</span>{" "}
                  {assignment.vehicle.vehicleType}
                </p>
                <p>
                  <span className="font-semibold">Category:</span>{" "}
                  {assignment.vehicle.category}
                </p>
                <p>
                  <span className="font-semibold">Status:</span>{" "}
                  {assignment.vehicle.status}
                </p>
              </div>

              {/* Driver Details */}
              <div>
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <User className="h-5 w-5 text-[#EC3D24]" />
                  Driver Details
                </h2>
                <p>
                  <span className="font-semibold">Name:</span>{" "}
                  {assignment.driver.name} {assignment.driver.surname}
                </p>
                <p>
                  <span className="font-semibold">Email:</span>{" "}
                  {assignment.driver.email}
                </p>
                <p>
                  <span className="font-semibold">ID Number:</span>{" "}
                  {assignment.driver.iD_Number}
                </p>
              </div>

              {/* Assigned By */}
              <div>
                <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#4338CA]" />
                  Assigned By
                </h2>
                <p>
                  <span className="font-semibold">Name:</span>{" "}
                  {assignment.assignedBy.name} {assignment.assignedBy.surname}
                </p>
                <p>
                  <span className="font-semibold">Email:</span>{" "}
                  {assignment.assignedBy.email}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-lg hover:shadow-lg transition-all duration-200 font-poppins"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewAssignmentDetails;
