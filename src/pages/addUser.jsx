import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import AddUserForm from "../components/Common/AddUserForm.jsx";
// REMOVED: import Sidebar from "../components/Common/SidebarNavigationSlimDemo.jsx";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT

export default function AdminDashboard() {
  const navigate = useNavigate();
  const storedRole = sessionStorage.getItem("role") || "admin";

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // The DynamicTwoPaneSidebar handles all layout states internally.

  return (
    // DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper - Receives dynamic padding from the sidebar's <main> element */}
      <div className="w-full bg-gray-100 min-h-screen py-8">
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-start min-h-full">
          <div className="max-w-6xl w-full">
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={() => navigate("/admin/users")}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            </div>
          </div>

          {/* Header */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950/20 border border-indigo-50 mb-8 w-full max-w-6xl">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Add New User
            </h1>
            <p className="text-gray-700 font-poppins text-sm max-w-3xl">
              Use this form to provision new user accounts, including drivers,
              managers, and administrative staff. Ensure accurate permissions
              are set.
            </p>
          </div>

          {/* Form Container */}
          <div className="mb-8 flex justify-center items-center flex-grow w-full max-w-6xl">
            <AddUserForm />
          </div>
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
