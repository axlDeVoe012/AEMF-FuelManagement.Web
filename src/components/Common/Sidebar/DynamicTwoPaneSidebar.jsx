import React, { useState, useEffect } from "react";
import { useSidebarLogic } from "./useSidebarLogic";
import { sidebarConfig, footerItems, softSpringEasing } from "./sidebar.config";
import { ChevronLeft, X, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../../../api/axios";

// *** ADDED: SweetAlert Import ***
import Swal from "sweetalert2";

// Placeholder for Logo - Replace null with import if you have the asset
import customLogo from "../../../assets/AEMFC-logo1.webp";

const handleSuccess = (message) => console.log("Success:", message);
const handleError = (message) => console.error("Error:", message);

// --- Constants ---
const RailWidth = "70px";
const ContentWidth = "230px";
const SidebarTransitionDuration = "500ms";
const MobileHeaderHeight = "56px";

// --- Reusable Presentation Components ---

const IconNavButton = ({ item, isActive, onClick }) => (
  <button
    type="button"
    className={`flex items-center justify-center rounded-lg size-10 min-w-10 transition-colors duration-300
      ${
        isActive
          ? "bg-indigo-600 text-neutral-50"
          : "hover:bg-slate-700 text-neutral-400 hover:text-neutral-50"
      }`}
    onClick={onClick}
    aria-label={item.label}
  >
    <item.icon size={20} />
  </button>
);

const DetailLink = ({ subItem, activePath, onClick }) => {
  const isActive = activePath === subItem.href;
  const Icon = subItem.icon;

  return (
    <a
      href={subItem.href}
      onClick={(e) => {
        e.preventDefault();
        onClick(subItem.href);
      }}
      className={`flex items-center gap-3 p-3 rounded-lg transition-colors duration-200 text-sm font-medium
        ${
          isActive
            ? "bg-slate-700 text-neutral-50"
            : "hover:bg-slate-800 text-neutral-300"
        }`}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      <span className="truncate">{subItem.label}</span>
      {subItem.badge && (
        <span className="ml-auto bg-red-600 text-[10px] rounded-full px-2 py-0.5 text-neutral-50 min-w-[1.5rem] text-center">
          {subItem.badge}
        </span>
      )}
    </a>
  );
};

// --- Main Layout Component ---

export function DynamicTwoPaneSidebar({ children }) {
  const navigate = useNavigate();

  // *** LOGIC: Keeping Snippet 1 State ***
  // New state to handle the visibility of the Rail on mobile specifically
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  const {
    activeMasterId,
    isContentOpen,
    isMobile,
    contentSidebarRef,
    handleMasterClick,
    handleDetailClick,
    setIsContentOpen,
    activeMasterItem,
    getDetailTitle,
    location,
    masterNavItems,
  } = useSidebarLogic(sidebarConfig, footerItems);

  const LogoIcon = footerItems[0].icon;

  // --- UPDATED: Logout Logic with SweetAlert ---
  const handleLogout = async () => {
    // 1. Trigger the Confirmation Modal
    const result = await Swal.fire({
      title: "Sign Out?",
      text: "Are you sure you want to end your session?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4F46E5", // Matches your Indigo-600 theme
      cancelButtonColor: "#d33", // Standard Red
      confirmButtonText: "Yes, log out",
      // Optional: Dark mode styling to match your sidebar
      background: "#1e293b", // Slate-800
      color: "#f8fafc", // Slate-50
    });

    // 2. If user clicks "Cancel" or clicks outside, stop execution
    if (!result.isConfirmed) return;

    // 3. Proceed with API logout
    try {
      const response = await api.post(
        "https://localhost:7096/api/auth/logout",
        {},
        { withCredentials: true }
      );

      if (response.data.status) {
        sessionStorage.clear(); // Clears all items
        handleSuccess(response.data.message);
        navigate("/");
      }
    } catch (err) {
      console.error("Logout failed:", err);
      handleError("Something went wrong. Logout failed");
    } finally {
      setIsContentOpen(false);
      setIsMobileNavOpen(false); // Ensure mobile menu closes
    }
  };

  // --- Styles Calculation ---

  // RAIL STYLE:
  // Mobile: Hidden (translated -100%) until isMobileNavOpen is true.
  // Desktop: Always visible (translated 0).
  const RailStyle = {
    transitionTimingFunction: softSpringEasing,
    transitionDuration: SidebarTransitionDuration,
    width: RailWidth,
    transform: isMobile
      ? isMobileNavOpen
        ? `translateX(0)`
        : `translateX(-100%)`
      : `translateX(0)`,
    zIndex: 60, // Rail is highest priority
  };

  // CONTENT STYLE:
  // Mobile: Appears to the right of the Rail (left: 70px).
  const ContentVisibleTransform = `translateX(0)`;
  const ContentHiddenTransform = `translateX(-120%)`; // Slide completely away

  const ContentStyle = {
    transitionTimingFunction: softSpringEasing,
    transitionDuration: SidebarTransitionDuration,
    width: isMobile ? `calc(100vw - ${RailWidth})` : ContentWidth,
    // On mobile, it sits next to the rail (70px). On desktop, it sits next to the rail (70px).
    left: RailWidth,
    top: isMobile ? MobileHeaderHeight : 0,
    height: isMobile ? `calc(100vh - ${MobileHeaderHeight})` : "100%",
    transform: isContentOpen ? ContentVisibleTransform : ContentHiddenTransform,
    zIndex: 50, // Content is below Rail
  };

  // Padding for the main content area
  const requiredPadding = isMobile
    ? "1rem" // Mobile content doesn't shift, the sidebar overlays it
    : isContentOpen
    ? `calc(${RailWidth} + ${ContentWidth})`
    : RailWidth;

  // --- Handlers (Keeping Snippet 1 Logic) ---

  const handleMobileMasterClick = (item) => {
    handleMasterClick(item);
    // If the item has no sub-items (direct link), close everything immediately
    if (!item.items || item.items.length === 0) {
      setIsMobileNavOpen(false);
      setIsContentOpen(false);
    }
  };

  const handleMobileDetailClick = (href) => {
    handleDetailClick(href);
    // Navigation happened: Close everything
    setIsContentOpen(false);
    setIsMobileNavOpen(false);
  };

  const toggleMobileMenu = () => {
    if (isMobileNavOpen) {
      // Close everything
      setIsMobileNavOpen(false);
      setIsContentOpen(false);
    } else {
      // Open Rail
      setIsMobileNavOpen(true);
    }
  };

  return (
    <div className="relative flex min-h-screen font-poppins overflow-x-hidden">
      {/* 1. Mobile Fixed Header */}
      {isMobile && (
        <div
          className="fixed top-0 left-0 right-0 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-4 z-[70]"
          style={{ height: MobileHeaderHeight }}
        >
          <button
            onClick={toggleMobileMenu}
            className="text-neutral-50 p-2 rounded-md hover:bg-slate-800"
            aria-label={isMobileNavOpen ? "Close menu" : "Open menu"}
          >
            {isMobileNavOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* STYLING: Using the Title from Snippet 2 */}
          <h1 className="text-lg font-semibold text-slate-400 font-poppins">
            AEMFC Fuel Management
          </h1>

          {/* Updated Logo Section: Uses Custom Logo if available, falls back to Icon */}
          <div className="size-10 flex items-center justify-center">
            {customLogo ? (
              <img
                src={customLogo}
                alt="App Logo"
                className="h-8 w-auto object-contain"
              />
            ) : (
              LogoIcon && <LogoIcon size={24} className="text-indigo-400" />
            )}
          </div>
        </div>
      )}

      {/* 2. Pane 1: Navigation Rail (Unified for Mobile & Desktop) */}
      <aside
        className={`flex flex-col fixed top-0 left-0 h-full bg-slate-900 text-slate-600 shadow-xl border-r border-slate-700
          ${isMobile ? "pt-[56px]" : ""} 
        `}
        style={RailStyle}
      >
        {/* Logo Area (Desktop Only) */}
        {!isMobile && (
          <div className="size-20 shrink-0 flex items-center justify-center">
            {customLogo ? (
              <img
                src={customLogo}
                alt="App Logo"
                // Image height increased from h-8 to h-9
                className="h-9 w-auto object-contain"
              />
            ) : (
              LogoIcon && <LogoIcon size={32} className="text-indigo-400" />
            )}
          </div>
        )}

        {/* Navigation Items */}
        <div className="flex-1 flex flex-col gap-2 p-2 overflow-y-auto">
          {masterNavItems.map((item) => (
            <IconNavButton
              key={item.id}
              item={item}
              isActive={
                item.id === activeMasterId ||
                (item.items &&
                  item.items.some((sub) => location.pathname === sub.href))
              }
              onClick={() => handleMobileMasterClick(item)}
            />
          ))}
        </div>

        {/* Footer Items */}
        <div className="p-2 border-t border-slate-700 space-y-2 shrink-0">
          {footerItems.map((item) => (
            <IconNavButton
              key={item.id}
              item={item}
              isActive={item.id === activeMasterId}
              onClick={() =>
                item.id === "logout"
                  ? handleLogout()
                  : handleMobileMasterClick(item)
              }
            />
          ))}
        </div>
      </aside>

      {/* 3. Pane 2: Content Sidebar (Detail Drawer) */}
      <aside
        ref={contentSidebarRef}
        // STYLING: Applied Snippet 2 visual styles (backdrop-blur-xl, bg-[#EC3D24]/70)
        className={`flex flex-col fixed h-full text-slate-700 shadow-xl border-r border-slate-700/40 transition-transform backdrop-blur-xl bg-[#EC3D24]/70`}
        style={ContentStyle}
      >
        {/* Header with Title */}
        <div className="flex justify-between items-center p-4 border-b border-slate-700/30 shrink-0 h-[60px]">
          <h3 className="text-lg font-semibold capitalize text-slate-100 truncate">
            {getDetailTitle(activeMasterId, activeMasterItem)}
          </h3>

          {/* Close button only for the content pane */}
          <button
            onClick={() => setIsContentOpen(false)}
            className="p-1 rounded-full hover:bg-black/20 text-slate-200"
          >
            <ChevronLeft size={20} />
          </button>
        </div>

        {/* Detail Links List */}
        <div className="flex-1 p-4 space-y-1 overflow-y-auto font-poppins">
          {activeMasterItem?.items?.map((subItem) => (
            <DetailLink
              key={subItem.label}
              subItem={subItem}
              activePath={location.pathname}
              onClick={handleMobileDetailClick} // Uses the logic handler that closes everything
            />
          )) || (
            <div className="text-sm text-slate-200 p-2">Select an option.</div>
          )}
        </div>
      </aside>

      {/* 4. Mobile Overlay (Backdrop) */}
      {isMobile && isMobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 transition-opacity duration-300"
          onClick={() => {
            setIsMobileNavOpen(false);
            setIsContentOpen(false);
          }}
        />
      )}

      {/* 5. Main Application Content Area */}
      <main
        className={`flex-1 min-h-screen transition-all duration-500`}
        style={{
          paddingLeft: requiredPadding,
          paddingRight: isMobile ? "1rem" : "2rem",
          paddingTop: isMobile ? MobileHeaderHeight : "1rem",
          transitionTimingFunction: softSpringEasing,
        }}
      >
        <div className="w-full mt-4">{children}</div>
      </main>
    </div>
  );
}
