import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AddTankForm from "../components/Common/AddTankForm";
// REMOVED: import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT

export default function AddTank() {
  const navigate = useNavigate();
  const storedRole = sessionStorage.getItem("role") || "admin";

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // The DynamicTwoPaneSidebar handles all layout states internally.

  return (
    // DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper - Receives dynamic padding from the sidebar's <main> element */}
      <div className="w-full bg-gray-100 min-h-screen py-8">
        <div className="max-w-6xl mx-auto px-4 lg:px-0 space-y-8">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate("/tanks")}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          </div>

          {/* Page Header */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950/20 border border-indigo-50">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Add New Tank
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page allows you to add a **new fuel tank** to the system.
              Fill in the required details below including tank information,
              specifications, and any additional notes. All fields marked with
              an asterisk (*) are required. Once submitted, the tank will be
              added to the system and available for fuel management operations.
            </p>
          </div>

          {/* Form Container */}
          <div className="bg-gray-100 p-6 rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100">
            <AddTankForm />
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
