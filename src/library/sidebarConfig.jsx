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
  LineChartUp03,
  CheckDone01,
  ClockFastForward,
  UsersPlus,
} from "@untitledui/icons";
import {
  LogOut,
  ChartPieIcon,
  FileStackIcon,
  BookOpenCheckIcon,
  CarIcon,
} from "lucide-react";
//Required Icons for driver
import {
  AlertTriangle, // Incident
  Fuel, // Refuel
  History, // History
  TrendingUp, // Performance
  Truck,
} from "lucide-react";

// Admins have full system access
const adminItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: BarChartSquare02,
    items: [
      { label: "Overview", href: "/admindashboard", icon: ChartPieIcon },
      {
        label: "Notifications",
        href: "/dashboard/theftalerts",
        icon: NotificationBox,
        badge: 7,
      },
    ],
  },
  {
    label: "Fleet",
    href: "/fleet",
    icon: Truck01,
    items: [
      { label: "All Vehicles", href: "/admin/vehicles", icon: Truck01 },
      {
        label: "Assign Loctions",
        href: "/fleet/assignlocations",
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
        href: "/fleet/maintenance",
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
    label: "Users",
    href: "/users",
    icon: Users01,
    items: [
      { label: "User List", href: "/admin/users", icon: UsersPlus },
      { label: "Add User", href: "/admin/adduser", icon: UsersPlus },
    ],
  },
  {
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
    ],
  },
  { label: "Reports", href: "/driver/reports", icon: FileStackIcon },

  { label: "Profile", href: "/myprofile", icon: User01 },
];

// Manager focuses on reports, assignments, and fleet
const managerItems = [
  {
    label: "Dashboard",
    href: "/managerdashboard",
    icon: BarChartSquare02,
    items: [
      { label: "Overview", href: "/managerdashboard", icon: ChartPieIcon },
      {
        label: "Notifications",
        href: "/dashboard/notifications",
        icon: NotificationBox,
        badge: 7,
      },
    ],
  },
  {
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
      { label: "Transponders", 
        href: "/managertransponderlist", 
        icon: Package 
      },
    ],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: Truck01,
    items: [
      { label: "Reports", 
        href: "/refuelreport",
         icon: FileStackIcon },
      {
        label: "Incidents",
        href: "/Incidentreport",
        icon: Fuel,
      },
      
    ],
  },
  { label: "Drivers", href: "/driverlist", icon: Users01 },
  
  { label: "Profile", href: "/myprofile", icon: User01 },
];

// Driver has reports(refuel, incidents), trips, history, performance
const driverItems = [
  {
    label: "Dashboard",
    href: "/driver/dashboard",
    icon: BarChartSquare02,
  },
  {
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
    label: "Trips",
    href: "/driver/trips",
    icon: Truck,
  },
  {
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
    label: "Profile",
    href: "/myprofile",
    icon: User01,
  },
];

export const sidebarConfig = {
  admin: adminItems,
  manager: managerItems,
  driver: driverItems,
};

export const footerItems = [
  { label: "Support", href: "/support", icon: LifeBuoy01 },
  { label: "Settings", href: "/settings", icon: Settings01 },
  { label: "Log out", onClick: "logout", icon: LogOut },
];
