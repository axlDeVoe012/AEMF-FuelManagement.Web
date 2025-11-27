import {
  HomeLine,
  BarChartSquare02,
  Truck01,
  Users01,
  Settings01,
  LifeBuoy01,
  User01,
  Package,
  NotificationBox,
  CheckDone01,
  ClockFastForward,
  UsersPlus,
} from "@untitledui/icons";
import {
  LogOut,
  ChartPieIcon,
  FileStackIcon,
  CarIcon,
  AlertTriangle,
  Fuel,
  History,
  Truck,
  ChartNoAxesCombinedIcon,
} from "lucide-react";

// --- Navigation Item Definitions ---

const adminItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    icon: BarChartSquare02,
    items: [
      { label: "Overview", href: "/admindashboard", icon: ChartPieIcon },
      {
        label: "Notifications",
        href: "/dashboard/notifications",
        icon: NotificationBox,
      },
    ],
  },
  {
    id: "fleet",
    label: "Fleet",
    href: "/fleet",
    icon: Truck01,
    items: [
      { label: "All Vehicles", href: "/admin/vehicles", icon: Truck01 },
      {
        label: "Assign Loctions",
        href: "/underdevelopment",
        icon: CheckDone01,
      },
      {
        label: "Vehicle Assignment",
        href: "/fleet/vehicleassignment",
        icon: CheckDone01,
      },
      {
        label: "Assign Manager",
        href: "/admin/assign-drivers-to-manager",
        icon: UsersPlus,
      },
      {
        label: "Maintenance",
        href: "/underdevelopment",
        icon: ClockFastForward,
      },
      {
        label: "Add Vehicle",
        href: "/admin/addvehicles",
        icon: CarIcon,
      },
    ],
  },
  {
    id: "users",
    label: "Users",
    href: "/users",
    icon: Users01,
    items: [
      { label: "User List", href: "/admin/users", icon: UsersPlus },
      { label: "Add User", href: "/admin/adduser", icon: UsersPlus },
    ],
  },
  {
    id: "tank",
    label: "Tank",
    href: "/tank",
    icon: Package,
    items: [
      {
        label: "Add Transponder",
        href: "/register-transponder",
        icon: Package,
      },
      { label: "Transponder List", href: "/transponderList", icon: Package },
      { label: "Tank List", href: "/tanks", icon: Package },
      { label: "Add Tank", href: "/add-tank", icon: Package },
      {
        label: "SimulateTheft",
        href: "/tanktelemetry",
        icon: ChartNoAxesCombinedIcon,
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    href: "/underdevelopment",
    icon: FileStackIcon,
    standalone: true,
  },
  {
    id: "profile",
    label: "Profile",
    href: "/myprofile",
    icon: User01,
    standalone: true,
  },
];

const managerItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/managerdashboard",
    icon: BarChartSquare02,
    items: [
      { label: "Overview", href: "/managerdashboard", icon: ChartPieIcon },
      {
        label: "Notifications",
        href: "/dashboard/notifications",
        icon: NotificationBox,
      },
    ],
  },
  {
    id: "fleet",
    label: "Fleet",
    href: "/fleet",
    icon: Truck01,
    items: [
      { label: "All Vehicles", href: "/admin/vehicles", icon: Truck01 },
      {
        label: "Vehicle Assignment",
        href: "/fleet/vehicleassignment",
        icon: CheckDone01,
      },
      {
        label: "Tanks",
        href: "/managertanklist",
        icon: Fuel,
      },
      { label: "Transponders", href: "/managertransponderlist", icon: Package },
      {
        label: "SimulateTheft",
        href: "/tanktelemetry",
        icon: ChartNoAxesCombinedIcon,
      },
    ],
  },
  {
    id: "drivers",
    label: "Drivers",
    href: "/driverlist",
    icon: Users01,
    standalone: true,
  },
  {
    label: "Reports",
    href: "/underdevelopment",
    icon: FileStackIcon,
    items: [
      {
        label: "Refuel",
        href: "/refuelreport",
        icon: Fuel,
      },
      { label: "Incidents", href: "/incidentreport", icon: HomeLine },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    href: "/myprofile",
    icon: User01,
    standalone: true,
  },
];

const driverItems = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/driver/dashboard",
    icon: BarChartSquare02,
    standalone: true,
  },
  {
    id: "reports",
    label: "Reports",
    href: "/driver/reports",
    icon: FileStackIcon,
    items: [
      {
        label: "Incident",
        href: "/driver/incident",
        icon: AlertTriangle,
      },
      { label: "Refuel", href: "/driver/refuel", icon: Fuel },
    ],
  },
  {
    id: "trips",
    label: "Trips",
    href: "/driver/trips",
    icon: Truck,
    standalone: true,
  },
  {
    id: "history",
    label: "History",
    href: "/driver/history",
    icon: History,
    items: [
      {
        label: "Trip History",
        href: "/driver/trip-history",
        icon: History,
      },
      {
        label: "Assigned Vehicles",
        href: "/driver/assigned-vehicles",
        icon: Truck,
      },
      {
        label: "Fuel Logs",
        href: "/driver/fuel-logs",
        icon: Fuel,
      },
    ],
  },
  {
    id: "profile",
    label: "Profile",
    href: "/myprofile",
    icon: User01,
    standalone: true,
  },
];

// --- Exports ---

export const sidebarConfig = {
  admin: adminItems,
  manager: managerItems,
  driver: driverItems,
};

export const footerItems = [
  {
    id: "support",
    label: "Support",
    href: "/support",
    icon: LifeBuoy01,
    standalone: true,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings01,
    standalone: true,
  },
  // Added isLogout flag for logic in useSidebarLogic
  {
    id: "logout",
    label: "Log out",
    href: "/login",
    icon: LogOut,
    standalone: true,
    isLogout: true,
  },
];

// Soft spring easing for smooth transitions
export const softSpringEasing = "cubic-bezier(0.34, 1.56, 0.64, 1)";
