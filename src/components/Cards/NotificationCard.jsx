import React from "react";
import {
  Fuel,
  TriangleAlert,
  Wrench,
  Info,
  CheckCircle,
  Clock,
} from "lucide-react";

// Helper function to calculate time ago
function timeAgo(date) {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  if (seconds < 10) return "just now";
  return Math.floor(seconds) + " seconds ago";
}

const getTriggerInfo = (triggerType) => {
  const type = triggerType?.toLowerCase() || "";
  if (type.includes("fuel")) return { Icon: Fuel, color: "blue" };
  if (type.includes("theft") || type.includes("alert")) return { Icon: TriangleAlert, color: "red" };
  if (type.includes("maintenance")) return { Icon: Wrench, color: "gray" };
  return { Icon: Info, color: "indigo" };
};

const NotificationCard = ({ notification, onMarkAsRead, onNotificationClick }) => {
  const {
    notificationID,
    message,
    dateSent,
    status,
    triggerType,
    tankID,
    vehicleNumberPlate,
    driverIDNumber,
  } = notification;

  const isUnread = status.toLowerCase() === "unread";
  const { Icon, color } = getTriggerInfo(triggerType);

  const formattedDate = new Date(dateSent).toLocaleString();
  const timeAgoString = timeAgo(dateSent);

  const colors = {
    red: {
      bg: "bg-red-50",
      iconBg: "bg-red-100",
      iconText: "text-red-600",
      border: "border-red-200",
      hoverBorder: "hover:border-red-300",
    },
    blue: {
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconText: "text-blue-600",
      border: "border-blue-200",
      hoverBorder: "hover:border-blue-300",
    },
    gray: {
        bg: "bg-gray-50",
        iconBg: "bg-gray-100",
        iconText: "text-gray-600",
        border: "border-gray-200",
        hoverBorder: "hover:border-gray-300",
    },
    indigo: {
        bg: "bg-indigo-50",
        iconBg: "bg-indigo-100",
        iconText: "text-indigo-600",
        border: "border-indigo-200",
        hoverBorder: "hover:border-indigo-300",
      },
  };
  
  const chosenColor = colors[color] || colors.indigo;

  const handleCardClick = () => {
    if (isUnread) {
      onMarkAsRead(notificationID);
    }
    if (onNotificationClick) {
      onNotificationClick(notification);
    }
  };

  return (
    <div className="relative flex items-start group">
      {/* Timeline visual elements */}
      <div className="absolute left-6 top-6 h-full border-l-2 border-dashed border-gray-200 group-last:hidden"></div>
      <div
        className={`flex-shrink-0 w-12 h-12 rounded-full ${isUnread ? chosenColor.iconBg : 'bg-gray-100'} ${isUnread ? chosenColor.iconText : 'text-gray-400'} flex items-center justify-center z-10 border-4 ${isUnread ? 'border-white' : 'border-gray-50'} ring-2 ${isUnread ? 'ring-indigo-100' : 'ring-gray-100'}`}
      >
        <Icon size={20} />
      </div>

      {/* Card Content */}
      <div
        onClick={handleCardClick}
        className={`ml-4 flex-grow p-5 rounded-2xl border flex gap-4 items-start transition-all duration-300 ${
          isUnread
            ? `${chosenColor.bg} ${chosenColor.border} ${chosenColor.hoverBorder} cursor-pointer shadow-sm`
            : "bg-gray-50 border-transparent"
        }`}
      >
        <div className="flex-1">
          <p className={`font-semibold text-gray-800 mb-1 ${isUnread ? "font-bold" : "font-medium"}`}>
            {message}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 mb-2">
            <div className="flex items-center gap-1.5" title={formattedDate}>
              <Clock size={14} />
              <span>{timeAgoString}</span>
            </div>
            {vehicleNumberPlate && <span className="font-mono bg-white border px-2 py-0.5 rounded-md text-xs">{vehicleNumberPlate}</span>}
            {tankID && <span className="font-mono bg-white border px-2 py-0.5 rounded-md text-xs">{tankID}</span>}
            {driverIDNumber && <span className="font-mono bg-white border px-2 py-0.5 rounded-md text-xs">{driverIDNumber}</span>}
          </div>
        </div>

        <div className="flex flex-col items-end justify-center h-full">
          {!isUnread && (
            <div className="flex items-center gap-2 text-sm font-medium text-green-600">
              <CheckCircle size={16} />
              <span>Read</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCard;
