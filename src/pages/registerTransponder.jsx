import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AddTransponderForm from "../components/Common/AddTransponderForm";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";

export default function RegisterTransponder() {
  const navigate = useNavigate();

  return (
    <DynamicTwoPaneSidebar initialRole={sessionStorage.getItem("role")}>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate("/transponderList")}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
        {/* Page Header */}
        <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
            Register New Transponder
          </h1>
          <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
            This page allows you to register a new transponder to the system.
            Fill in the required details below including transponder
            information, specifications, and any additional notes. All fields
            marked with an asterisk (*) are required. Once submitted, the
            transponder will be added to the system and available for assignment
            to vehicles.
          </p>
        </div>
        {/* Form Container */}
        <div className="bg-gray-50 p-6 rounded-2xl shadow-lg backdrop-blur-xl">
          <AddTransponderForm />
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
