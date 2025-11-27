import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { sidebarConfig, footerItems } from "../../library/sidebarConfig";
import { useAuth } from "../../context/authContext";
import {
  PanelLeftClose,
  PanelRightClose,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";

const storedName = sessionStorage.getItem("name") || "System";
const storedSurname = sessionStorage.getItem("surname") || "User";
const storedEmail = sessionStorage.getItem("email") || "User@gmail.com";
const storedAvatar = sessionStorage.getItem("userAvatar") || null;

export default function SidebarNew() {
  const { user } = useAuth();
  const role = user?.role || sessionStorage.getItem("role") || "driver";
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [openItem, setOpenItem] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const hoverTimeoutRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) {
        setCollapsed(true);
        setMobileOpen(false);
      } else {
        setMobileOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const profile = {
    name: user?.fullname || `${storedName} ${storedSurname}`,
    email: storedEmail,
    avatar: storedAvatar,
  };

  const items = sidebarConfig[role] || [];

  const handleLogout = () => {
    // Clear session and navigate to login
    sessionStorage.clear();
    navigate("/login");
  };

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileOpen(!mobileOpen);
    } else {
      setCollapsed(!collapsed);
    }
  };

  const handleItemClick = (item) => {
    if (item.items && item.items.length > 0) {
      setOpenItem(openItem === item.label ? null : item.label);
    } else if (item.href) {
      navigate(item.href);
      if (isMobile) {
        setMobileOpen(false);
      }
    }
  };

  const handleItemHover = (itemLabel) => {
    if (collapsed && !isMobile) {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
      setHoveredItem(itemLabel);
    }
  };

  const handleItemLeave = () => {
    if (collapsed && !isMobile) {
      hoverTimeoutRef.current = setTimeout(() => {
        setHoveredItem(null);
      }, 300);
    }
  };

  // Tooltip component for showing labels when sidebar is collapsed
  const Tooltip = ({ label, position = "right" }) => {
    if (!collapsed || isMobile) return null;

    return (
      <div
        className={`absolute z-50 px-3 py-2 text-sm font-medium text-white bg-[#4338CA] rounded-lg shadow-sm tooltip ${position}-tooltip`}
        style={{
          top: "50%",
          transform: "translateY(-50%)",
          left: position === "right" ? "100%" : "auto",
          right: position === "left" ? "100%" : "auto",
          marginLeft: position === "right" ? "10px" : "0",
          marginRight: position === "left" ? "10px" : "0",
          whiteSpace: "nowrap",
        }}
      >
        {label}
        <div
          className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 tooltip-arrow ${position}-arrow`}
          style={{
            top: "50%",
            left: position === "right" ? "-4px" : "auto",
            right: position === "left" ? "-4px" : "auto",
            transform:
              position === "right"
                ? "translateY(-50%) rotate(45deg)"
                : "translateY(-50%) rotate(45deg)",
          }}
        />
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && mobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile menu button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed hidden sm:block top-4 left-4 z-50 p-3 rounded-full bg-gray-800 text-white lg:hidden shadow-md"
          aria-label="Toggle menu"
          style={{ zIndex: 1000 }}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      )}

      <div
        className={`sidebar-container flex flex-col min-h-screen bg-gray-950 text-white shadow-lg transition-all duration-300 ${
          isMobile
            ? `fixed top-0 left-0 z-40 h-full transform ${
                mobileOpen ? "translate-x-0" : "-translate-x-full"
              } w-64`
            : collapsed
            ? "w-18 md:w-20"
            : "w-65"
        }`}
        onMouseLeave={() => setHoveredItem(null)}
      >
        {/* Toggle Button - Desktop */}
        {!isMobile && (
          <div className="flex justify-end p-2">
            <button
              onClick={toggleSidebar}
              className="p-2 rounded hover:bg-gray-600 transition"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelRightClose className="w-5 h-5" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          </div>
        )}

        {/* User Profile */}
        <div
          className={`flex items-center gap-3 p-4 ${collapsed ? "justify-center" : ""}`}
          onMouseEnter={() => !isMobile && collapsed && handleItemHover("profile")}
          onMouseLeave={handleItemLeave}
        >
          <div className="relative">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt="User Avatar"
                className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-gray-600 object-cover"
              />
            ) : (
              <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-gray-600 bg-gray-700 flex items-center justify-center text-xl font-bold text-white">
                {profile.name.charAt(0)}
              </div>
            )}
            {hoveredItem === "profile" && <Tooltip label={profile.name} />}
          </div>
          {!collapsed && (
            <div className="truncate">
              <p className="font-semibold truncate">{profile.name}</p>
              <p className="text-sm text-gray-400 truncate">{profile.email}</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex flex-col flex-1 overflow-y-auto px-1 py-2">
          {items.map((item) => {
            const isActive =
              window.location.pathname === item.href ||
              (item.items && item.items.some((sub) => window.location.pathname.startsWith(sub.href)));

            const Icon = item.icon;
            const hasSubItems = item.items && item.items.length > 0;

            return (
              <div
                key={item.label}
                className="flex flex-col mb-1 relative"
                onMouseEnter={() => handleItemHover(item.label)}
                onMouseLeave={handleItemLeave}
              >
                <div
                  className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors duration-200 ${
                    isActive ? "bg-gray-700" : "hover:bg-gray-800"
                  }`}
                  onClick={() => handleItemClick(item)}
                  aria-expanded={hasSubItems ? openItem === item.label : undefined}
                  aria-haspopup={hasSubItems ? "true" : undefined}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleItemClick(item);
                    }
                  }}
                >
                  {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
                  {!collapsed && <span className="flex-1 truncate">{item.label}</span>}

                  {item.badge && !collapsed && (
                    <span className="ml-auto bg-red-600 text-xs rounded-full px-2 py-1 min-w-[1.5rem] text-center">
                      {item.badge}
                    </span>
                  )}

                  {hasSubItems && !collapsed && (
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        openItem === item.label ? "rotate-180" : ""
                      }`}
                    />
                  )}
                </div>

                {/* Tooltip for collapsed */}
                {hoveredItem === item.label && <Tooltip label={item.label} />}

                {/* Submenu */}
                {hasSubItems && openItem === item.label && !collapsed && (
                  <div className="flex flex-col pl-9 mt-1 space-y-1">
                    {item.items.map((subItem) => {
                      const SubIcon = subItem.icon;
                      const isSubActive = window.location.pathname === subItem.href;
                      return (
                        <div
                          key={subItem.label}
                          className={`flex items-center gap-2 p-2 rounded-xl transition-colors duration-200 cursor-pointer ${
                            isSubActive ? "bg-gray-700" : "hover:bg-gray-800"
                          }`}
                          onClick={() => {
                            navigate(subItem.href);
                            if (isMobile) setMobileOpen(false);
                          }}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              navigate(subItem.href);
                              if (isMobile) setMobileOpen(false);
                            }
                          }}
                        >
                          {SubIcon && <SubIcon className="w-4 h-4 flex-shrink-0" />}
                          <span className="truncate">{subItem.label}</span>
                          {subItem.badge && (
                            <span className="ml-auto bg-red-600 text-xs rounded-full px-2 py-1">
                              {subItem.badge}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Footer Section */}
        <div className="mt-auto py-2 px-1 border-t border-gray-700">
          {footerItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => {
                  if (item.href) {
                    navigate(item.href);
                    if (isMobile) setMobileOpen(false);
                  }
                  if (item.onClick === "logout") {
                    handleLogout();
                    if (isMobile) setMobileOpen(false);
                  }
                }}
                className="flex items-center gap-3 w-full p-3 rounded-xl transition-colors duration-200 hover:bg-gray-800"
                aria-label={item.label}
              >
                {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
