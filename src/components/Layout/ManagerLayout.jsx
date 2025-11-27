import React, { useState, useEffect } from "react";
import SidebarNavigationSlimDemo from "../Common/SidebarNavigationSlimDemo";

const ManagerLayout = ({ children }) => {
  const storedRole = sessionStorage.getItem("role");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen flex w-full">
      {/* Sidebar - Persistent across navigation */}
      <SidebarNavigationSlimDemo
        role={storedRole}
        onCollapsedChange={setSidebarCollapsed}
      />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col overflow-y-auto transition-all duration-300 ${
          isMobile ? "w-full" : sidebarCollapsed ? "ml-18 md:ml-20" : "ml-65"
        } ${
          !isMobile && sidebarCollapsed
            ? "w-[calc(100vw-4.5rem)] md:w-[calc(100vw-5rem)]"
            : !isMobile
            ? "w-[calc(100vw-16rem)]"
            : ""
        }`}
      >
        {children}
      </div>
    </div>
  );
};

export default ManagerLayout;
