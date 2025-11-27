import { useState, useMemo, useEffect } from "react";
import {
  Fuel,
  Map as MapIcon,
  Activity,
  UserCircle,
  ChevronDown,
  ChevronUp,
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
import useSignalR from "../../hooks/useSignalR";
import AnalyticsSummary from "./AnalyticsSummary";
import ChartsSection from "./ChartsSection";
import SelectionDetails from "./SelectionDetails";
import RefuelModal from "../Modals/RefuelModal";
import AlertCard from "../Cards/AlertCard";
import TankCard from "../Cards/TankCard";
import VehicleCard from "../Cards/VehicleCard";
import { calculateVehicleFuelPercentage } from "../Common/helpers";
import { useNavigate } from "react-router-dom";
import LiveMap from "./LiveMap.jsx";
import useVehiclesLive from "../../hooks/useVehiclesLive";
import { DynamicTwoPaneSidebar } from "../../components/Common/Sidebar/DynamicTwoPaneSidebar.jsx";
import api from "../../api/axios";
import { useTelemetry } from "../../hooks/useTelemetry.js";

const MiningFuelDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);

  // 1. NEW: State to store high-frequency updates
  const [liveTelemetry, setLiveTelemetry] = useState({});

  const { connection } = useSignalR("/dashboardHub");
  const navigate = useNavigate();
  const { telemetryConnection } = useTelemetry("/telemetryHub");
  const [selectedTank, setSelectedTank] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [refuelModalOpen, setRefuelModalOpen] = useState(false);
  const [refuelAmount, setRefuelAmount] = useState("");
  const [timeRange, setTimeRange] = useState("7d");
  const [isFleetExpanded, setIsFleetExpanded] = useState(false);
  const [vehicleData, setVehicleData] = useState(null);

  const { vehicles, loading: vehiclesLoading } = useVehiclesLive();

  const storedRole = sessionStorage.getItem("role") || "admin";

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
        return Fuel;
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

  // --- Fetch Initial Data ---
  useEffect(() => {
    const fetchInitialData = async () => {
      const userEmail = sessionStorage.getItem("email");
      if (!userEmail) return;
      try {
        const response = await api.get("/AdminDashboard/Get-Dashboard-Data", {
          params: { email: userEmail, days: getDaysFromTimeRange(timeRange) },
        });
        setDashboardData(response.data);
      } catch (error) {
        console.error("Failed to fetch initial dashboard data", error);
      }
    };
    fetchInitialData();
  }, [timeRange]);

  // --- SignalR Updates ---
  useEffect(() => {
    if (connection) {
      // Listen for general updates (alerts, tanks)
      connection.on("DashboardUpdated", (updatedData) => {
        setDashboardData(updatedData);
      });

      // 2. NEW: Listen for high-frequency telemetry
      connection.on("ReceiveTelemetry", (payload) => {
        if (payload && payload.vin) {
          setLiveTelemetry((prev) => ({
            ...prev,
            [payload.vin]: payload,
          }));
        }
      });
    }

    if (telemetryConnection) {
      // The C# code uses this hub to send ALL telemetry payloads.
      // We must merge these into the liveTelemetry map, just like above.
      telemetryConnection.on("ReceiveTelemetry", (telemetryPayload) => {
        console.log("Telemetry Payload:", telemetryPayload);
        setVehicleData((prev) => ({
          ...prev,
          [telemetryPayload.vin]: telemetryPayload,
        }));
        console.log("Updated Vehicle Data:", vehicleData);
      });

      // When a trip stops, update the map state
      telemetryConnection.on("TripStopped", (telemetryPayload) => {
        setVehicleData((prev) => ({
          ...prev,
          [telemetryPayload.vin]: telemetryPayload,
        }));
      });
    }

    return () => {
      connection?.off("DashboardUpdated");
      connection?.off("ReceiveTelemetry");
      telemetryConnection?.off("ReceiveTelemetry");
    };
  }, [connection]);

  // 3. NEW: Helper to merge static data with live telemetry
  const getMergedVehicleData = (staticVehicle) => {
    const liveData = liveTelemetry[staticVehicle.vin];

    if (liveData) {
      // Calculate real-time liters based on live percentage
      const currentFuelLiters =
        (liveData.fuelLevelPercent / 100) * staticVehicle.capacity;

      return {
        ...staticVehicle,
        currentFuel: currentFuelLiters,
        fuelPercent: liveData.fuelLevelPercent, // Live % for the bar
        odometer: liveData.odometerKm,
        status:
          liveData.alerts && liveData.alerts.length > 0 ? "Alert" : "Moving",
      };
    }

    // Fallback to static DB data
    const staticPercent = staticVehicle.mountedDevice?.fuelLevelPercent || 0;
    return {
      ...staticVehicle,
      currentFuel: (staticPercent / 100) * staticVehicle.capacity,
      fuelPercent: staticPercent,
      odometer: staticVehicle.mountedDevice?.odometerKm || 0,
    };
  };

  // --- Transform Data ---
  const sampleConsumptionData = useMemo(
    () =>
      dashboardData?.fuelConsumptionTrends?.reduce((acc, trend) => {
        const date = trend.date.includes("T")
          ? trend.date.split("T")[0]
          : trend.date;
        const existing = acc.find((item) => item.date === date);
        if (existing) {
          if (trend.fuelType.toLowerCase() === "diesel") {
            existing.diesel += trend.volume;
          } else if (trend.fuelType.toLowerCase() === "petrol") {
            existing.petrol += trend.volume;
          }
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

  const analytics = useMemo(() => {
    if (!dashboardData || vehiclesLoading) {
      return {
        totalDiesel: 0,
        totalPetrol: 0,
        totalFuelConsumption: 0,
        dieselConsumption: 0,
        petrolConsumption: 0,
        lowFuelVehicles: [],
        vehiclesInMaintenance: [],
        avgDieselConsumption: 0,
        avgPetrolConsumption: 0,
        activeAlerts: [],
        totalUsers: 0,
        totalVehicles: 0,
      };
    }

    const lowFuelVehicles = vehicles.filter(
      (v) => calculateVehicleFuelPercentage(v) < 20
    );
    const vehiclesInMaintenance = vehicles.filter(
      (v) => v.status === "Maintenance"
    );
    const activeAlerts = (dashboardData.alerts || []).filter(
      (alert) => !alert.resolved
    );
    const dieselTanks = dashboardData.stationaryTanks.filter(
      (tank) => tank.fuelType === "Diesel"
    );

    const avgDieselConsumption =
      dieselTanks.length > 0
        ? dieselTanks.reduce((sum, tank) => sum + tank.dailyConsumption, 0) /
          dieselTanks.length
        : 0;

    const petrolTanks = dashboardData.stationaryTanks.filter(
      (tank) => tank.fuelType === "Petrol"
    );
    const avgPetrolConsumption =
      petrolTanks.length > 0
        ? petrolTanks.reduce((sum, tank) => sum + tank.dailyConsumption, 0) /
          petrolTanks.length
        : 0;

    return {
      totalDiesel: dashboardData.totalDieselAvailable,
      totalPetrol: dashboardData.totalPetrolAvailable,
      totalFuelConsumption:
        dashboardData.dieselConsumptionToday +
        dashboardData.petrolConsumptionToday,
      dieselConsumption: dashboardData.dieselConsumptionToday,
      petrolConsumption: dashboardData.petrolConsumptionToday,
      lowFuelVehicles,
      vehiclesInMaintenance,
      avgDieselConsumption,
      avgPetrolConsumption,
      activeAlerts,
      totalUsers: dashboardData.totalUsersCount,
      totalVehicles: vehicles.length,
    };
  }, [dashboardData, vehicles, vehiclesLoading]);

  const handleRefuel = async (amount) => {
    if (!selectedVehicle || !amount) return;
    setRefuelModalOpen(false);
    setRefuelAmount("");
  };

  const handleDismissAlert = async (alertId) => {
    setDashboardData((prev) => ({
      ...prev,
      alerts: (prev.alerts || []).map((alert) =>
        alert.id === alertId ? { ...alert, resolved: true } : alert
      ),
    }));
  };

  const handleCloseSelection = () => {
    setSelectedTank(null);
    setSelectedVehicle(null);
  };

  const LoadingSpinner = (text) => (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <div className="absolute h-full w-full animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <Fuel className="h-10 w-10 text-blue-600" />
        </div>
        <p className="mt-4 text-lg font-medium text-gray-700">{text}</p>
      </div>
    </div>
  );

  if (!dashboardData || vehiclesLoading) {
    return LoadingSpinner("Loading Dashboard...");
  }

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6">
        <div className="max-w-[1920px] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
                Mining Fleet Dashboard
              </h1>
              <p className="text-gray-600 text-sm mt-1">
                Real-time monitoring of fuel consumption and distribution.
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
                    {sessionStorage.getItem("surname")}
                  </span>
                </p>
                <p className="text-xs text-gray-600">
                  {sessionStorage.getItem("email")}
                </p>
              </div>
            </div>
          </div>

          {/* 1. Analytics Summary */}
          <AnalyticsSummary analytics={analytics} />

          {/* 2. Charts Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <ChartsSection
              consumptionData={sampleConsumptionData}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
            />
          </div>

          {/* 3. Stationary Tanks */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <Fuel className="h-5 w-5 text-blue-600" /> Stationary Tanks
              </h2>
              <span className="text-xs font-medium bg-gray-100 px-2 py-1 rounded text-gray-600">
                {dashboardData.stationaryTanks.length} Total
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {dashboardData.stationaryTanks.map((tank) => (
                <TankCard
                  key={tank.tankID}
                  tank={tank}
                  onClick={() => navigate(`/view-tank/${tank.tankID}`)}
                />
              ))}
            </div>
          </div>

          {/* 4. Alerts Section */}
          {analytics.activeAlerts.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-red-600" /> Active Alerts
                </h2>
                <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                  {analytics.activeAlerts.length} New
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(dashboardData.alerts || [])
                  .filter((alert) => !alert.resolved)
                  .map((alert) => (
                    <AlertCard
                      key={alert.id}
                      alert={alert}
                      onDismiss={handleDismissAlert}
                    />
                  ))}
              </div>
            </div>
          )}

          {/* 5. Fleet Overview */}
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
                        odometerReading: vehicle.odometer || vehicle.odometerKm,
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

          {/* Live Map */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-1 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <MapIcon className="h-5 w-5 text-indigo-600" /> Live Fleet Map
              </h2>
              <span className="text-xs text-gray-500">
                Real-time GPS tracking
              </span>
            </div>
            <div className="w-full h-[500px] md:h-[600px] relative z-0">
              <LiveMap />
            </div>
          </div>
        </div>

        {/* Modals */}
        <RefuelModal
          isOpen={refuelModalOpen}
          onClose={() => setRefuelModalOpen(false)}
          selectedVehicle={selectedVehicle}
          onConfirm={handleRefuel}
        />
        <SelectionDetails
          selectedTank={selectedTank}
          selectedVehicle={selectedVehicle}
          onClose={handleCloseSelection}
          onRefuel={() => setRefuelModalOpen(true)}
        />
      </div>
    </DynamicTwoPaneSidebar>
  );
};

export default MiningFuelDashboard;
