import { useState, useEffect, useRef } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import {
  PanelLeftClose,
  PanelRightClose,
  ChevronDown,
  Menu,
  X,
  Home,
  User,
  Settings,
  LogOut,
} from "lucide-react";
import api from "../../api/axios";

import { handleError, handleSuccess } from "./SwalAlert";

export default function SidebarNavigationSlim({ footerItems, items, profile, fixed = false, onCollapsedChange }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (onCollapsedChange) {
      onCollapsedChange(collapsed);
    }
  }, [collapsed, onCollapsedChange]);
  const [openItem, setOpenItem] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const hoverTimeoutRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);

      // Auto-collapse on mobile
      if (mobile) {
        setCollapsed(true);
        setMobileOpen(false);
      } else {
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Initial check

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    try {
      const response = await api.post(
        "https://localhost:7096/api/auth/logout",
        {},
        { withCredentials: true }
      );

      if (response.data.status) {
        sessionStorage.removeItem("accessToken");
        sessionStorage.removeItem("role");
        sessionStorage.removeItem("name");
        sessionStorage.removeItem("surname");
        sessionStorage.removeItem("email");
        sessionStorage.removeItem("rememberMe");

        handleSuccess(response.data.message);
        navigate("/");
      }
    } catch (err) {
      console.error("Logout failed:", err);
      handleError("Something went wrong. Logout failed");
    }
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

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (isMobile && mobileOpen && !e.target.closest(".sidebar-container")) {
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile, mobileOpen]);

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

  // Get the top 4 most important navigation items for mobile bottom bar
  const getMobileNavItems = () => {
    // Try to get the first 4 items from the sidebar config
    const mainItems = items ? items.slice(0, 4) : [];

    // If we don't have enough items, add some defaults
    if (mainItems.length < 4) {
      return [
        ...mainItems,
        { label: "Home", icon: Home, href: "/" },
        { label: "Profile", icon: User, href: "/profile" },
        { label: "Settings", icon: Settings, href: "/settings" },
      ].slice(0, 4);
    }

    return mainItems;
  };

  const mobileNavItems = getMobileNavItems();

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
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      )}

      <div
        className={`sidebar-container flex flex-col ${fixed ? 'fixed top-0 left-0 h-screen' : 'min-h-screen'} bg-gray-950 text-white shadow-lg transition-all duration-300
          ${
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
          className={`flex items-center gap-3 p-4 ${
            collapsed ? "justify-center" : ""
          }`}
          onMouseEnter={() =>
            !isMobile && collapsed && handleItemHover("profile")
          }
          onMouseLeave={handleItemLeave}
        >
          <div className="relative">
            <img
              src={profile.avatar}
              alt="User Avatar"
              className="w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-gray-600 object-cover"
            />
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
          {items &&
            items.map((item) => {
              // Highlight parent item if current path matches it or any of its subitems
              const isActive =
                location.pathname === item.href ||
                (item.items &&
                  item.items.some((sub) =>
                    location.pathname.startsWith(sub.href)
                  ));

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
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors duration-200
                    ${isActive ? "bg-gray-700" : "hover:bg-gray-800"}`}
                    onClick={() => handleItemClick(item)}
                    aria-expanded={
                      hasSubItems ? openItem === item.label : undefined
                    }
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
                    {!collapsed && (
                      <span className="flex-1 truncate">{item.label}</span>
                    )}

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
                        const isSubActive = location.pathname === subItem.href;
                        return (
                          <Link
                            key={subItem.label}
                            to={subItem.href}
                            className={`flex items-center gap-2 p-2 rounded-xl transition-colors duration-200
                            ${
                              isSubActive ? "bg-gray-700" : "hover:bg-gray-800"
                            }`}
                            onClick={() => isMobile && setMobileOpen(false)}
                          >
                            {SubIcon && (
                              <SubIcon className="w-4 h-4 flex-shrink-0" />
                            )}
                            <span className="truncate">{subItem.label}</span>
                            {subItem.badge && (
                              <span className="ml-auto bg-red-600 text-xs rounded-full px-2 py-1">
                                {subItem.badge}
                              </span>
                            )}
                          </Link>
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
                  if (item.onClick == "logout") {
                    handleLogout();
                    if (isMobile) setMobileOpen(false);
                  }
                }}
                className={`flex items-center gap-3 w-full p-3 rounded-xl transition-colors duration-200
                  hover:bg-gray-800`}
                aria-label={item.label}
              >
                {Icon && <Icon className="w-5 h-5 flex-shrink-0" />}
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <nav
          className="fixed bottom-0 left-0 right-0 bg-gray-900 flex justify-around items-center py-2 border-t border-gray-700 z-50"
          aria-label="Mobile navigation"
        >
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.href ||
              (item.items &&
                item.items.some((sub) =>
                  location.pathname.startsWith(sub.href)
                ));
            return (
              <button
                key={item.label}
                onClick={() => {
                  navigate(item.href);
                  setMobileOpen(false);
                }}
                className={`flex flex-col items-center justify-center text-sm text-white ${
                  isActive ? "text-indigo-400" : "text-gray-400"
                }`}
                aria-label={item.label}
              >
                {Icon && <Icon className="w-6 h-6" />}
                <span className="mt-1">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
