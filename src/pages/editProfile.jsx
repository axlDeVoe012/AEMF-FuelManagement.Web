import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import EditProfileForm from "../components/Common/EditProfileForm.jsx";
// REMOVED: import SidebarNavigationSlimDemo from "../components/Common/SidebarNavigationSlimDemo.jsx";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT

export default function EditProfile() {
  const navigate = useNavigate();
  const { id } = useParams();
  const storedRole = sessionStorage.getItem("role") || "admin";

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // The DynamicTwoPaneSidebar handles these internally now.

  return (
    // DynamicTwoPaneSidebar acts as the root layout container
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      {/* Main Content Wrapper - This div receives the dynamic padding from the sidebar's <main> element */}
      <div className=" bg-gray-100 min-h-screen py-8 m-6">
        <div className="max-w-6xl mx-auto px-4 lg:px-0 space-y-8">
          <div className="flex justify-between items-center mb-6">
            <button
              onClick={() => navigate(`/profile/${id}`)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-br from-[#291be9] to-[#020483] text-white rounded-3xl hover:shadow-lg transition-all font-poppins"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          </div>

          {/* Page Header */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg shadow-indigo-950/20 border border-indigo-50">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[#4338CA] to-[#EC3D24] bg-clip-text text-transparent mb-2 font-poppins">
              Edit Profile
            </h1>
            <p className="mb-6 text-gray-700 font-poppins text-sm max-w-3xl">
              This page allows you to edit your profile details. Modify the
              required information below and save the changes. All fields marked
              with an asterisk (*) are required. Ensure all information is
              accurate before submitting.
            </p>
          </div>

          {/* Form Container */}

          <EditProfileForm />
        </div>
      </div>
    </DynamicTwoPaneSidebar>
  );
}
