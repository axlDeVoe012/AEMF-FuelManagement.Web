import React from "react";
import {
  Plus,
  ChevronRight,
  Car,
  AlertTriangle,
  CheckCircle,
  Clock,
  MapPin,
  DollarSign,
  Star,
  User,
  TrendingUp,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export function MainCard({ title, icon, children }) {
  return (
    <div className="bg-white rounded-2xl w-full shadow-lg shadow-indigo-950/5 p-6 md:p-8 border border-gray-100 hover:shadow-xl transition-all duration-300">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-3 text-gray-800">
        {icon &&
          React.createElement(icon, {
            className: "h-5 w-5 text-[#4338CA]",
            strokeWidth: 2,
          })}
        {title}
      </h2>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export function MainInfoCard({ label, value, trend, icon }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:from-white hover:to-gray-50 transition-all duration-200 border border-gray-100 group">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-100 rounded-lg group-hover:bg-indigo-200 transition-colors duration-200">
          {icon &&
            React.createElement(icon, {
              className: "h-4 w-4 text-[#4338CA]",
              strokeWidth: 2,
            })}
        </div>
        <div>
          <p className="text-gray-600 text-sm font-medium">{label}</p>
          <p className="text-lg font-bold text-gray-900">{value}</p>
        </div>
      </div>
      {trend && (
        <span
          className={`text-sm font-semibold px-2 py-1 rounded-full ${
            trend > 0 ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
          }`}
        >
          {trend > 0 ? "+" : ""}
          {trend}%
        </span>
      )}
    </div>
  );
}

export function FeatureCard({
  title,
  action,
  actionUrl,
  children,
  history,
  historyUrl,
  icon,
}) {
  const navigate = useNavigate();

  const childrenCount = Array.isArray(children)
    ? children.length
    : children
    ? 1
    : 0;

  return (
    <div className="bg-white rounded-2xl w-full shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 group">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="p-2 bg-gradient-to-r from-[#4338CA] to-[#1400f3] rounded-xl">
              {React.createElement(icon, {
                className: "h-5 w-5 text-white",
                strokeWidth: 2,
              })}
            </div>
          )}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
            <div className="w-16 h-1 bg-gradient-to-r from-[#EC3D24] to-[#fd2803] rounded-full"></div>
          </div>
        </div>
        <button
          onClick={() => navigate(actionUrl)}
          className="bg-gradient-to-r from-[#4338CA] to-[#1400f3] text-white px-4 py-2 rounded-full text-base font-semibold flex items-center justify-center hover:from-blue-700 hover:to-purple-700 transform hover:-translate-y-0.5 transition-all duration-200 shadow-md hover:shadow-lg min-w-[140px] group/btn"
        >
          <Plus className="mr-2 h-4 w-4 group-hover/btn:rotate-90 transition-transform duration-200" />
          {action}
        </button>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            Recent Activity
            <span className="ml-2 text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full font-medium">
              {childrenCount}
            </span>
          </h3>
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-4 w-4 mr-1" />
            Last 7 days
          </div>
        </div>
        <div className="space-y-3">{children}</div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <button
          onClick={() => navigate(historyUrl)}
          className="text-[#4338CA] hover:text-[#1400f3] font-medium text-sm flex items-center group/link transition-all duration-200 hover:gap-2"
        >
          {history}
          <ChevronRight className="ml-1 h-4 w-4 group-hover/link:translate-x-0.5 transition-transform duration-200" />
        </button>
      </div>
    </div>
  );
}

export function MiniFeatureCard({
  title,
  vehicle,
  main,
  timestamp,
  type,
  earnings,
  rating,
  location,
}) {
  const statusConfig = {
    Resolved: {
      borderColor: "border-l-green-500",
      textColor: "text-green-600",
      bgColor: "bg-green-50",
      dotColor: "bg-green-500",
      icon: CheckCircle,
    },
    "Under Review": {
      borderColor: "border-l-amber-500",
      textColor: "text-amber-600",
      bgColor: "bg-amber-50",
      dotColor: "bg-amber-500",
      icon: Clock,
    },
    Unresolved: {
      borderColor: "border-l-red-500",
      textColor: "text-red-600",
      bgColor: "bg-red-50",
      dotColor: "bg-red-500",
      icon: AlertTriangle,
    },
    default: {
      borderColor: "border-l-blue-500",
      textColor: "text-blue-600",
      bgColor: "bg-blue-50",
      dotColor: "bg-blue-500",
      icon: Car,
    },
  };

  const config = statusConfig[main] || statusConfig.default;
  const StatusIcon = config.icon;

  return (
    <div
      className={`w-full ${config.borderColor} border-l-4 rounded-r-xl ${config.bgColor} p-4 hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 cursor-pointer group`}
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
        <div className="flex-1">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-white rounded-lg border border-gray-200 group-hover:border-gray-300 transition-colors duration-200">
              <StatusIcon
                className={`h-4 w-4 ${config.textColor}`}
                strokeWidth={2}
              />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900 text-base mb-2 line-clamp-2">
                {title}
              </p>

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Car className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">{vehicle}</span>
                </div>

                {location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span>{location}</span>
                  </div>
                )}

                {earnings && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <span className="font-semibold text-green-600">
                      ${earnings}
                    </span>
                  </div>
                )}

                {rating && (
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                    <span>{rating}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex sm:flex-col sm:items-end sm:text-right gap-2 sm:gap-1">
          <span
            className={`${config.textColor} font-semibold text-sm px-3 py-1 rounded-full bg-white border border-current/20 whitespace-nowrap flex items-center gap-1`}
          >
            <StatusIcon className="h-3 w-3" />
            {main}
          </span>
          <p className="text-xs text-gray-500 font-medium whitespace-nowrap flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {timestamp}
          </p>
        </div>
      </div>
    </div>
  );
}

export function DriverStats({ trips, onlineHours }) {
  const stats = [
    {
      label: "Today's Trips",
      value: trips,
      icon: Car,
      color: "from-blue-500 to-cyan-600",
      bgColor: "from-blue-50 to-cyan-50",
      trend: 12.5,
      description: "Completed trips",
    },
    {
      label: "Online Hours",
      value: `${onlineHours}h`,
      icon: Clock,
      color: "from-purple-500 to-indigo-600",
      bgColor: "from-purple-50 to-indigo-50",
      description: "Active time",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-gradient-to-br from-white to-gray-50/80 rounded-2xl p-6 border border-gray-100/80 hover:border-gray-200 transition-all duration-300 hover:shadow-lg group"
        >
          {/* Header with icon and trend */}
          <div className="flex items-center justify-between mb-4">
            <div
              className={`p-3 rounded-xl bg-gradient-to-r ${stat.bgColor} border border-gray-200/50 group-hover:scale-110 transition-transform duration-300`}
            >
              <stat.icon
                className={`h-6 w-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}
              />
            </div>
            {stat.trend && (
              <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded-full text-xs font-semibold">
                <TrendingUp className="h-3 w-3" />
                {stat.trend}%
              </div>
            )}
          </div>

          {/* Main value */}
          <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
            {stat.value}
          </h3>

          {/* Label and description */}
          <p className="text-sm font-semibold text-gray-700 mb-1">
            {stat.label}
          </p>
          <p className="text-xs text-gray-500">{stat.description}</p>

          {/* Progress bar for online hours */}
          {stat.label === "Online Hours" && (
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 transition-all duration-1000"
                  style={{ width: `${(parseFloat(onlineHours) / 12) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-1 text-right">
                {Math.round((parseFloat(onlineHours) / 12) * 100)}% of daily
                goal
              </p>
            </div>
          )}

          {/* Rating stars */}
          {stat.label === "Driver Rating" && (
            <div className="flex items-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.floor(parseFloat(rating))
                      ? "text-amber-500 fill-amber-500"
                      : star === Math.ceil(parseFloat(rating)) &&
                        parseFloat(rating) % 1 !== 0
                      ? "text-amber-500 fill-amber-500 fill-opacity-50"
                      : "text-gray-300"
                  }`}
                />
              ))}
              <span className="text-xs text-gray-500 ml-1">({rating}/5)</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
