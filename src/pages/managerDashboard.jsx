import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Fuel as FuelIcon,
  Map as MapIcon,
  ChartNoAxesCombined as ChartNoAxesCombinedIcon,
  UserCircle,
  TriangleAlert as TriangleAlertIcon,
  Users,
  Car,
  Bus,
  Truck,
  Bike,
  Hammer,
  Loader,
  Cog,
  Tractor,
  Shovel,
  Pickaxe,
  Wrench,
  Ambulance,
  Flame,
} from "lucide-react";
import TankCard from "../components/Cards/TankCard";
import VehicleCard from "../components/Cards/VehicleCard";
import ChartsSection from "../components/Dashboard/ChartsSection";
import NotificationBell from "../components/Cards/NotificationBell";
// REMOVED: import Sidebar from "../components/Common/SidebarNavigationSlimDemo";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar"; // NEW DYNAMIC IMPORT

import LiveMap from "../components/Dashboard/LiveMap";

import api from "../api/axios";
import { useTelemetry } from "../hooks/useTelemetry.js";
import useAlerts from "../hooks/useAlerts";

// --- Driver Overview Table Component ---
function DriverOverview({ drivers }) {
  const [showAll, setShowAll] = useState(false);
  const visibleDrivers = showAll ? drivers : drivers.slice(0, 10);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-bold text-gray-800">Driver Overview</h2>
        <button
          onClick={() => setShowAll(!showAll)}
          className="px-3 py-1 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          {showAll ? "Show Less" : "View All"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Gender
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Assigned Vehicle
              </th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">
                Fuel Used (L)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {visibleDrivers.length > 0 ? (
              visibleDrivers.map((d, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-3 font-medium text-gray-900">
                    {d.name} {d.surname}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-500">
                    {d.gender}
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-600">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-medium text-gray-700 border border-gray-200">
                      {d.vehicle}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm font-bold text-gray-800 text-right">
                    {d.fuelUsedLiters}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  className="px-6 py-8 text-center text-gray-500 text-sm"
                >
                  No driver data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const { alerts, dismissAlert } = useAlerts();
  const { telemetryConnection } = useTelemetry("/telemetryHub");
  const [vehicleData, setVehicleData] = useState(null);

  // --- REMOVED: sidebarCollapsed, isMobile state & resize listener ---
  // This state is now managed entirely by DynamicTwoPaneSidebar
  // --- HELPER: Get Icon based on Type ---
  const getVehicleIcon = (vehicleType) => {
    switch (vehicleType) {
      case "Car":
        return Car;
      case "Bus":
        return Bus;
      case "Truck":
        return Truck;
      case "Motorcycle":
        return Bike;
      case "Dump Truck":
        return Truck;
      case "Tipper Truck":
        return Truck;
      case "Water Bowser":
        return Truck;
      case "Fuel Truck":
        return FuelIcon;
      case "Excavator":
        return Hammer;
      case "Front-End Loader":
        return Loader;
      case "Bulldozer":
        return Hammer;
      case "Grader":
        return Hammer;
      case "Haul Truck":
        return Truck;
      case "Forklift":
        return Loader;
      case "Crane Truck":
        return Cog;
      case "Utility Vehicle (Bakkie)":
        return Car;
      case "Tractor":
        return Tractor;
      case "Scraper":
        return Shovel;
      case "Drill Rig":
        return Pickaxe;
      case "Shotcrete Machine":
        return Wrench;
      case "Concrete Mixer Truck":
        return Truck;
      case "Service Vehicle":
        return Wrench;
      case "Personnel Transport Vehicle":
        return Bus;
      case "Ambulance":
        return Ambulance;
      case "Fire Truck":
        return Flame;
      default:
        return Car;
    }
  };
  const legendItems = [
    { label: "Light Vehicle", type: "Car" },
    { label: "Trucks/Haulers", type: "Truck" },
    { label: "Fuel Tanker", type: "Fuel Truck" },
    { label: "Excavator/Grader", type: "Excavator" },
    { label: "Loader/Forklift", type: "Front-End Loader" },
    { label: "Crane", type: "Crane Truck" },
    { label: "Tractor", type: "Tractor" },
    { label: "Scraper", type: "Scraper" },
    { label: "Drill Rig", type: "Drill Rig" },
    { label: "Service/Repair", type: "Service Vehicle" },
    { label: "Transport", type: "Bus" },
    { label: "Emergency", type: "Ambulance" },
  ];

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState("7d");
  const [showAllVehicles, setShowAllVehicles] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const storedRole = sessionStorage.getItem("role") || "manager";
  const managerId = sessionStorage.getItem("email");

  const getDaysFromTimeRange = (range) => {
    switch (range) {
      case "7d":
        return 7;
      case "30d":
        return 30;
      case "90d":
        return 90;
      default:
        return 7;
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await api.get("/FleetDashboard/overview", {
          params: { email: managerId, days: getDaysFromTimeRange(timeRange) },
        });
        setDashboardData(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const fetchUnreadCount = async () => {
      try {
        const response = await api.get("/notifications/unread");
        setUnreadNotifCount(response.data.count);
      } catch (err) {
        console.error("Error fetching unread notification count:", err);
      }
    };

    if (managerId) {
      fetchDashboardData();
      fetchUnreadCount();
    }

    if (telemetryConnection) {
      telemetryConnection.on("ReceiveTelemetry", (telemetryPayload) => {
        console.log("Telemetry Payload:", telemetryPayload);
        setVehicleData((prev) => ({
          ...prev,
          [telemetryPayload.vin]: telemetryPayload,
        }));
        console.log("Updated Vehicle Data:", vehicleData);
      });

      telemetryConnection.on("TripStopped", (telemetryPayload) => {
        setVehicleData((prev) => ({
          ...prev,
          [telemetryPayload.vin]: telemetryPayload,
        }));
      });
    }
    return () => {
      telemetryConnection?.off("ReceiveTelemetry");
      telemetryConnection?.off("TripStopped");
    };
  }, [managerId, timeRange, telemetryConnection]);

  // --- Data Transformation & Memoization ---

  // 1. Tanks
  const tankData = useMemo(
    () =>
      dashboardData?.stationaryTanks?.map((tank) => ({
        id: tank.tankID,
        type: tank.fuelType,
        location: tank.location,
        currentLevel: tank.fuelLevel,
        capacity: tank.capacity,
        avgConsumption: tank.dailyConsumption,
        lastRefill: new Date().toISOString().split("T")[0],
      })) || [],
    [dashboardData]
  );

  // 2. Vehicles
  const vehicles = useMemo(
    () =>
      dashboardData?.activeVehicles?.map((vehicle) => ({
        id: vehicle.vehicleName,
        vin: vehicle.vin,
        class: vehicle.vehicleType,
        status: vehicle.isAssigned ? "Active" : "Inactive",
        type: vehicle.fuelType,
        currentFuel: vehicle.fuelLevel,
        fuelCapacity: vehicle.capacity,
        avgConsumption: vehicle.consumption,
        lastRefuel:
          vehicle.lastMaintenanceDate?.split("T")[0] ||
          new Date().toISOString().split("T")[0],
        odometer: vehicle.distanceTraveled,
        latitude: vehicle.latitude,
        longitude: vehicle.longitude,
      })) || [],
    [dashboardData]
  );

  // 3. Map Filter: Only show active/assigned vehicles
  const mapVehicles = useMemo(
    () => vehicles.filter((v) => v.status === "Active"),
    [vehicles]
  );

  // 4. Consumption Trends
  const sampleConsumptionData = useMemo(
    () =>
      dashboardData?.fuelConsumptionTrends?.reduce((acc, trend) => {
        const date = trend.date.includes("T")
          ? trend.date.split("T")[0]
          : trend.date;

        const existing = acc.find((item) => item.date === date);

        if (existing) {
          if (trend.fuelType.toLowerCase() === "diesel")
            existing.diesel += trend.volume;
          else if (trend.fuelType.toLowerCase() === "petrol")
            existing.petrol += trend.volume;
        } else {
          acc.push({
            date,
            diesel:
              trend.fuelType.toLowerCase() === "diesel" ? trend.volume : 0,
            petrol:
              trend.fuelType.toLowerCase() === "petrol" ? trend.volume : 0,
          });
        }
        return acc;
      }, []) || [],
    [dashboardData]
  );

  // 5. Drivers
  const drivers = useMemo(
    () =>
      dashboardData?.driverOverview?.map((driver) => ({
        name: driver.name,
        surname: driver.surname,
        gender: driver.gender,
        vehicle: driver.vehicle,
        fuelUsedLiters: driver.fuelUsedLiters,
      })) || [],
    [dashboardData]
  );

  const dieselTanks = useMemo(
    () =>
      tankData.filter(
        (tank) => tank.type && tank.type.toLowerCase() === "diesel"
      ),
    [tankData]
  );

  const petrolTanks = useMemo(
    () =>
      tankData.filter(
        (tank) => tank.type && tank.type.toLowerCase() === "petrol"
      ),
    [tankData]
  );

  const avgDieselConsumption = useMemo(() => {
    if (dieselTanks.length === 0) return 0;
    const totalConsumption = dieselTanks.reduce(
      (sum, tank) => sum + tank.avgConsumption,
      0
    );
    return Math.round(totalConsumption / dieselTanks.length);
  }, [dieselTanks]);

  const avgPetrolConsumption = useMemo(() => {
    if (petrolTanks.length === 0) return 0;
    const totalConsumption = petrolTanks.reduce(
      (sum, tank) => sum + tank.avgConsumption,
      0
    );
    return Math.round(totalConsumption / petrolTanks.length);
  }, [petrolTanks]);

  const { dieselConsumptionToday, petrolConsumptionToday, todaysConsumption } =
    useMemo(() => {
      const todayStr = new Date().toISOString().split("T")[0];
      let diesel = 0;
      let petrol = 0;

      if (dashboardData?.fuelConsumptionTrends) {
        for (const trend of dashboardData.fuelConsumptionTrends) {
          const trendDate = trend.date.split("T")[0];
          if (trendDate === todayStr) {
            if (trend.fuelType.toLowerCase() === "diesel") {
              diesel += trend.volume;
            } else if (trend.fuelType.toLowerCase() === "petrol") {
              petrol += trend.volume;
            }
          }
        }
      }
      // Fallback to API values if trends are empty for today
      if (diesel === 0 && petrol === 0) {
        diesel = dashboardData?.dieselConsumptionToday || 0;
        petrol = dashboardData?.petrolConsumptionToday || 0;
      }

      return {
        dieselConsumptionToday: diesel,
        petrolConsumptionToday: petrol,
        todaysConsumption: diesel + petrol,
      };
    }, [dashboardData]);

  // Metrics
  const dieselAvailable = dashboardData?.totalDieselAvailable || 0;
  const petrolAvailable = dashboardData?.totalPetrolAvailable || 0;

  const totalDriversCount = dashboardData?.totalDriversCount || 0;
  const lowFuelVehicles =
    dashboardData?.activeVehicles?.filter((vehicle) => vehicle.fuelLevel < 20)
      .length || 0;

  return (
    // CRITICAL FIX: DynamicTwoPaneSidebar is now the top-level layout wrapper
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        <div className="max-w-[1920px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                Fleet Manager Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Monitor fuel levels, vehicle status, and driver performance.
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-3 border border-gray-200/60">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-[#1501f3] rounded-full flex items-center justify-center">
                <UserCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {sessionStorage.getItem("name") || "Admin User"}{" "}
                  <span className="text-sm font-semibold text-gray-900">
                    {sessionStorage.getItem("surname")}{" "}
                  </span>
                </p>
                <p className="text-xs text-gray-600">
                  {sessionStorage.getItem("email")}
                </p>
              </div>
            </div>

            {/* <NotificationBell alerts={alerts} onDismiss={dismissAlert} /> */}
          </div>

          {/* Loading / Error States */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              <span className="ml-3 text-gray-600 font-medium">
                Loading dashboard...
              </span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* 1. Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">
                  <div className="rounded-full bg-blue-100 p-3">
                    <FuelIcon className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {dieselAvailable.toLocaleString()} L
                    </p>
                    <p className="text-sm text-gray-600">Diesel Available</p>
                    <p className="text-xs text-gray-500">
                      Avg: {avgDieselConsumption} L/day
                    </p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">
                  <div className="rounded-full bg-yellow-100 p-3">
                    <FuelIcon className="w-6 h-6 text-black" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {petrolAvailable.toLocaleString()} L
                    </p>
                    <p className="text-sm text-gray-600">Petrol Available</p>
                    <p className="text-xs text-gray-500">
                      Avg: {avgPetrolConsumption} L/day
                    </p>
                  </div>
                </div>
                <div className="bg-white p-4 rounded-xl shadow">
                  <div className="flex items-center">
                    <div className="rounded-full bg-green-100 p-3 mr-4">
                      <span className="text-black text-xl">
                        <ChartNoAxesCombinedIcon className="w-6 h-6" />
                      </span>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-gray-900">
                        {todaysConsumption.toLocaleString()} L
                      </p>
                      <p className="text-sm text-gray-600">
                        Today's Consumption
                      </p>
                      <p className="text-xs text-gray-500">
                        D: {(dieselConsumptionToday || 0).toLocaleString()} L /
                        P: {(petrolConsumptionToday || 0).toLocaleString()} L
                      </p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
                  <div className="p-3 bg-purple-50 rounded-full text-purple-600">
                    <Users size={24} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {totalDriversCount}
                    </p>
                    <p className="text-sm text-gray-600">Total Drivers</p>
                    <p className="text-xs text-gray-500">in your fleet</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
                  <div className="p-3 bg-orange-50 rounded-full text-orange-600">
                    <Car size={24} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {dashboardData?.activeVehiclesCount || 0}
                    </p>
                    <p className="text-sm text-gray-600">Active Vehicles</p>
                    <p className="text-xs text-gray-500">currently operating</p>
                  </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center gap-4">
                  <div className="p-3 bg-red-50 rounded-full text-red-600">
                    <TriangleAlertIcon size={24} />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {unreadNotifCount}
                    </p>
                    <p className="text-sm text-gray-600">Alerts</p>
                    <p className="text-xs text-gray-500">
                      system notifications
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. Stationary Tanks */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold text-gray-800">
                    Stationary Tanks
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {tankData.map((tank) => (
                    <TankCard
                      key={tank.id}
                      tank={tank}
                      onClick={() => navigate(`/view-tank/${tank.id}`)}
                    />
                  ))}
                </div>
              </div>

              {/* 3. Vehicle Fleet */}
              {vehicleData && Object.keys(vehicleData).length > 0 && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-semibold text-gray-800">
                        Live Telemetry Feed
                      </h2>
                      <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded text-gray-600">
                        {/* Use Object.keys to count */}
                        {Object.keys(vehicleData).length} Vehicles Reporting
                      </span>
                    </div>

                    {/* Your Expand/Collapse button logic here... */}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {/* CRITICAL FIX: 
                        1. Use Object.values() to turn the Map into an Array 
                        2. Map over that array 
                    */}
                    {Object.values(vehicleData).map((vehicle) => {
                      return (
                        <VehicleCard
                          key={vehicle.vin} // Ensure this is unique
                          vehicle={{
                            id: vehicle.vin,
                            vehicleName:
                              vehicle.vehicleName ||
                              vehicle.numberPlate ||
                              "Unknown",

                            // Map your Telemetry Payload fields here
                            vin: vehicle.vin,
                            route: vehicle.routeName,
                            ignitionStatus: vehicle.ignitionOn,
                            odometerReading:
                              vehicle.odometer || vehicle.odometerKm,
                            averageConsumption: vehicle.averageConsumption,

                            // Standard Fields (Ensure these exist in your payload or provide defaults)
                            class: vehicle.vehicleType,
                            status: vehicle.status,
                            type: vehicle.fuelType,

                            // Fuel Data
                            currentFuel: vehicle.curentFuelLevel,
                            fuelPercent: vehicle.fuelLevelPercent, // Assuming payload has fuelLevelPercent
                            fuelCapacity: vehicle.capacity, // Fallback if capacity isn't in payload

                            lastRefuel: new Date().toLocaleTimeString(), // Or use a timestamp from payload
                          }}
                          onClick={() => navigate(`/vehicle/${vehicle.vin}`)}
                          showDetails={true}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4. Driver Overview (Full Width) */}
              <div className="w-full">
                <DriverOverview drivers={drivers} />
              </div>

              {/* 5. Charts Section (Full Width) */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <ChartsSection
                  consumptionData={sampleConsumptionData}
                  timeRange={timeRange}
                  onTimeRangeChange={setTimeRange}
                />
              </div>
              {/* Legend */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 ">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Fleet Icon Legend
                </h3>
                <div className="flex flex-wrap items-center gap-6 overflow-x-auto pb-2">
                  {legendItems.map((item, index) => {
                    const IconComponent = getVehicleIcon(item.type);
                    return (
                      <div key={index} className="flex items-center gap-2">
                        <div className="p-1.5 bg-gray-50 rounded-md border border-gray-200">
                          <IconComponent className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className="text-xs font-medium text-gray-700 whitespace-nowrap">
                          {item.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 6. Live Map Section (Bottom, showing only assigned/active vehicles) */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <MapIcon className="h-5 w-5 text-indigo-600" />
                    Live Fleet Map
                  </h2>
                  <span className="text-xs text-white bg-indigo-600 px-3 py-1 rounded-full font-medium">
                    {mapVehicles.length} Assigned Vehicles
                  </span>
                </div>
                <div className="w-full h-[500px] relative z-0">
                  <LiveMap vehicles={mapVehicles} />
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Note: If RefuelModal or SelectionDetails were here, they should be placed just before this closing tag. */}
    </DynamicTwoPaneSidebar>
  );
};

export default ManagerDashboard;
