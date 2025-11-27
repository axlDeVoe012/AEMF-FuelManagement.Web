import { useState } from "react";
import { FaBell } from "react-icons/fa";
import AlertCard from "../Cards/AlertCard";

const NotificationBell = ({ alerts, onDismiss }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        className="relative"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <FaBell className="text-2xl text-indigo-600" />
        {alerts.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
            {alerts.length}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-90 bg-white rounded-xl shadow-lg border z-50">
          <div className="p-3 border-b">
            <h3 className="text-sm font-semibold text-gray-900">
              Alerts
            </h3>
          </div>
          <div className="max-h-90 overflow-y-auto p-3 space-y-3">
            {alerts.length === 0 ? (
              <p className="text-sm text-gray-500 text-center">
                No new alerts 🎉
              </p>
            ) : (
              alerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  onDismiss={onDismiss}
                />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
