import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import EditVehicleForm from "../components/Common/EditVehicleForm";

export default function EditVehicle() {
  const navigate = useNavigate();

  return (
    <DynamicTwoPaneSidebar initialRole={sessionStorage.getItem("role")}>
      <div className="m-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate("/admin/vehicles")}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          </div>
          {/* Page Header */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950 m-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Edit Vehicle
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page allows you to edit vehicle details. Modify the required
              information below and save the changes. All fields marked with an
              asterisk (*) are required. Ensure all information is accurate
              before submitting.
            </p>
          </div>
          {/* Form Container */}
          <div className="bg-gray-100">
            <EditVehicleForm />
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
