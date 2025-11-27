import {
  UserCircle,
  Truck,
  Eye,
  Fuel,
  CalendarDays,
  ClipboardList,
  AlertCircle,
  TrendingUp,
  MapPin,
  Gauge,
  Wrench,
  Battery,
  Zap,
  Clock,
  ChevronRight,
} from "lucide-react";
import { useRefuelHistory } from "../hooks/useRefuelHistory";
import { DynamicTwoPaneSidebar } from "../components/Common/Sidebar/DynamicTwoPaneSidebar";
import {
  MainCard,
  MainInfoCard,
  FeatureCard,
  MiniFeatureCard,
} from "../components/Cards/DashboardCards";
import { useDriverData } from "../data/driverData";
import ViewAssignmentDetails from "../components/Common/ViewAssignmentDetails";
import { useState, useEffect } from "react";
import useFullVehicleData from "../hooks/useFullVehicleData";
import { useIncidentHistory } from "../hooks/useIncidentHistory";
import api from "../api/axios";
import { Toaster, toast } from "react-hot-toast";

export default function DriverDashboard() {
  const storedRole = "driver";
  const { user, assignments, loading, abtUser } = useDriverData();
  const [activeHours, setActiveHours] = useState("00:00:00");
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const { fullVehicleData } = useFullVehicleData(assignments);
  const {
    refuels,
    loading: refuelsLoading,
    error: refuelsError,
  } = useRefuelHistory();
  const {
    incidents,
    loading: incidentsLoading,
    error: incidentsError,
  } = useIncidentHistory();

  useEffect(() => {
    const calculateActiveHours = () => {
      let firstLoginTime = localStorage.getItem("firstLoginTime");
      const now = Date.now();
      if (
        !firstLoginTime ||
        firstLoginTime.includes(":") ||
        now - firstLoginTime > 86400000
      ) {
        firstLoginTime = now.toString();
        localStorage.setItem("firstLoginTime", firstLoginTime);
      }

      const start = parseInt(firstLoginTime, 10);
      const diff = now - start;

      if (diff < 0) {
        setActiveHours("00:00:00");
        return;
      }

      const h = Math.floor(diff / 1000 / 60 / 60);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setActiveHours(
        `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s
          .toString()
          .padStart(2, "0")}`
      );
    };

    calculateActiveHours();

    const interval = setInterval(calculateActiveHours, 1000);
    return () => clearInterval(interval);
  }, []);

  const calculateFuelPercentage = (assignment) => {
    const fullVehicle = fullVehicleData[assignment.vin];
    if (fullVehicle?.capacity && fullVehicle?.fuelLevel) {
      return Math.round(fullVehicle.fuelLevel);
    }
    return 0;
  };

  const handleStartTrip = async () => {
    const activeAssignment = assignments.find(
      (assignment) => assignment.isActive === true
    );
    if (!activeAssignment) {
      toast.error("No active vehicle assignment found.");
      return;
    }
    const vin = activeAssignment.vin;
    try {
      const vehiclesResponse = await api.get(`/Vehicle/get-All-Vehicle`);
      const vehicles = vehiclesResponse.data.vehicles;
      const vehicle = vehicles.find((v) => v.vin === vin);
      if (!vehicle || !vehicle.mountedDevice || !vehicle.mountedDevice.imei) {
        toast.error("Vehicle IMEI not found.");
        return;
      }
      const imei = vehicle.mountedDevice.imei;
      console.log("Starting trip with IMEI:", imei);
      const response = await api.post(`/FMC650Device/start-trip`, null, {
        params: { imei },
      });
      console.log("Start trip response:", response);
      toast.success("Trip started successfully!");
    } catch (error) {
      console.error("Error starting trip:", error);
      toast.error("Failed to start trip. Please try again.");
    }
  };

  const handleStopTrip = async () => {
    const activeAssignment = assignments.find(
      (assignment) => assignment.isActive === true
    );
    if (!activeAssignment) {
      toast.error("No active vehicle assignment found.");
      return;
    }
    const vin = activeAssignment.vin;
    try {
      const vehiclesResponse = await api.get(`/Vehicle/get-All-Vehicle`);
      const vehicles = vehiclesResponse.data.vehicles;
      const vehicle = vehicles.find((v) => v.vin === vin);
      if (!vehicle || !vehicle.mountedDevice || !vehicle.mountedDevice.imei) {
        toast.error("Vehicle IMEI not found.");
        return;
      }
      const imei = vehicle.mountedDevice.imei;
      console.log("Stopping trip with IMEI:", imei);
      const response = await api.post(`/FMC650Device/stop-trip`, null, {
        params: { imei },
      });
      console.log("Stop trip response:", response);
      toast.success("Trip stopped successfully!");
    } catch (error) {
      console.error("Error stopping trip:", error);
      toast.error("Failed to stop trip. Please try again.");
    }
  };

  return (
    <DynamicTwoPaneSidebar initialRole={storedRole}>
      <div className="m-6 font-poppins text-slate-800">
        {/* Header */}
        <header className="mb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 bg-gradient-to-r from-gray-900 to-indigo-900 bg-clip-text text-transparent">
                Driver Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Monitor your vehicle, trips, and assignments in real-time
              </p>
            </div>
            <div className="flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-3 border border-gray-200/60">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-[#1501f3] rounded-full flex items-center justify-center">
                <UserCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  Welcome back, {user.name}
                </p>
                <p className="text-xs text-gray-600">{user.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Driver Stats Overview */}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Left Column - Welcome & Vehicle */}
          <div className="xl:col-span-3 space-y-8">
            {/* Welcome & Vehicle Assignment Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MainCard title="Driver Profile" icon={UserCircle}>
                <div className="space-y-4">
                  {abtUser.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50/80 rounded-xl hover:bg-white transition-colors duration-200 group"
                    >
                      <span className="text-sm font-medium text-gray-600">
                        {item.label}
                      </span>
                      <span className="text-base font-semibold text-gray-900">
                        {item.value}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2"></div>
                </div>
              </MainCard>

              <MainCard title="Vehicle Assignment" icon={Truck}>
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-4 border-indigo-600 border-t-red-600"></div>
                    <p className="text-sm text-gray-500">
                      Loading vehicle data...
                    </p>
                  </div>
                ) : assignments.filter(
                    (assignment) => assignment.isActive === true
                  ).length > 0 ? (
                  <>
                    {assignments
                      .filter((assignment) => assignment.isActive === true)
                      .slice(0, 1)
                      .map((assignment) => {
                        const fullVehicle = fullVehicleData[assignment.vin];
                        const fuelPercentage =
                          calculateFuelPercentage(assignment);

                        return (
                          <div key={assignment.id} className="space-y-4">
                            {/* Vehicle Header */}
                            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-4 border border-indigo-100">
                              <div className="flex items-center justify-between mb-3">
                                <div>
                                  <h3 className="font-bold text-gray-900 text-lg">
                                    {assignment.vehicle.vehicleName}
                                  </h3>
                                  <p className="text-sm text-gray-600">
                                    {assignment.vehicle.numberPlate}
                                  </p>
                                </div>
                                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                                  <Truck className="h-6 w-6 text-indigo-600" />
                                </div>
                              </div>

                              {/* Fuel Gauge */}
                              <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">
                                    Fuel Level
                                  </span>
                                  <span className="font-semibold text-gray-900">
                                    {fuelPercentage}%
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-2 rounded-full transition-all duration-500 ${
                                      fuelPercentage > 70
                                        ? "bg-green-500"
                                        : fuelPercentage > 30
                                        ? "bg-amber-500"
                                        : "bg-red-500"
                                    }`}
                                    style={{ width: `${fuelPercentage}%` }}
                                  ></div>
                                </div>
                              </div>
                            </div>

                            {/* Vehicle Details */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="bg-white p-3 rounded-xl border border-gray-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <Fuel className="h-4 w-4 text-indigo-600" />
                                  <span className="text-xs font-medium text-gray-600">
                                    Capacity
                                  </span>
                                </div>
                                <p className="font-semibold text-gray-900">
                                  {fullVehicle?.capacity || "N/A"}L
                                </p>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-gray-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <Gauge className="h-4 w-4 text-green-600" />
                                  <span className="text-xs font-medium text-gray-600">
                                    Current Fuel
                                  </span>
                                </div>
                                <p className="font-semibold text-gray-900">
                                  {fullVehicle?.capacity &&
                                  fullVehicle?.fuelLevel
                                    ? (
                                        (fullVehicle.fuelLevel / 100) *
                                        fullVehicle.capacity
                                      ).toFixed(1)
                                    : "N/A"}
                                  L
                                </p>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-gray-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <CalendarDays className="h-4 w-4 text-amber-600" />
                                  <span className="text-xs font-medium text-gray-600">
                                    Assignment Start
                                  </span>
                                </div>
                                <p className="font-semibold text-gray-900 text-sm">
                                  {new Date(
                                    assignment.assignmentDate
                                  ).toLocaleDateString()}
                                </p>
                              </div>

                              <div className="bg-white p-3 rounded-xl border border-gray-100">
                                <div className="flex items-center gap-2 mb-1">
                                  <Wrench className="h-4 w-4 text-blue-600" />
                                  <span className="text-xs font-medium text-gray-600">
                                    Last Inspection
                                  </span>
                                </div>
                                <p className="font-semibold text-gray-900 text-sm">
                                  {fullVehicle?.lastMaintenanceDate
                                    ? new Date(
                                        fullVehicle.lastMaintenanceDate
                                      ).toLocaleDateString()
                                    : "N/A"}
                                </p>
                              </div>
                            </div>

                            {/* Action Button */}
                            <button
                              onClick={() => {
                                setSelectedAssignment(assignment);
                                setShowViewModal(true);
                              }}
                              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-xl hover:from-indigo-700 hover:to-purple-800 transform hover:-translate-y-0.5 transition-all duration-200 font-semibold shadow-lg hover:shadow-xl"
                            >
                              <Eye className="h-4 w-4" />
                              View Full Details
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                  </>
                ) : (
                  <div className="text-center py-12 space-y-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto">
                      <Truck className="h-8 w-8 text-gray-400" />
                    </div>
                    <div>
                      <p className="text-gray-900 font-semibold">
                        No Active Assignments
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        You don't have any vehicle assignments at the moment
                      </p>
                    </div>
                  </div>
                )}
              </MainCard>
            </div>

            {/*Quick Actions */}
            <MainCard title="Quick Actions" icon={Zap}>
              <div className="space-y-3">
                {[
                  {
                    icon: ClipboardList,
                    label: "Start Trip",
                    color: "from-[#EC3D24] to-red-900",
                    onClick: handleStartTrip,
                  },
                  {
                    icon: MapPin,
                    label: "Stop Trip",
                    color: "from-blue-900 to-[#1501f3]",
                    onClick: handleStopTrip,
                  },
                ].map((action, index) => (
                  <button
                    key={index}
                    onClick={action.onClick}
                    className={`w-full flex items-center gap-3 p-4 bg-gradient-to-r ${action.color} text-white rounded-full hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 font-medium`}
                  >
                    <action.icon className="h-5 w-5" />
                    {action.label}
                    <ChevronRight className="h-4 w-4 ml-auto" />
                  </button>
                ))}
              </div>
            </MainCard>

            {/* Logs Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-6">
              <FeatureCard
                title="Log Refills"
                action="Log Refill"
                actionUrl="/driver/refuel"
                history="View Refill History"
                historyUrl="#"
                icon={Fuel}
              >
                {refuelsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-4 border-indigo-600 border-t-red-600"></div>
                    <span className="ml-2 text-sm text-gray-500">
                      Loading refuels...
                    </span>
                  </div>
                ) : refuelsError ? (
                  <div className="text-center py-4 text-sm text-red-500">
                    {refuelsError}
                  </div>
                ) : refuels.length === 0 ? (
                  <div className="text-center py-4 text-sm text-gray-500">
                    No refuels logged yet.
                  </div>
                ) : (
                  refuels.map((refuel, index) => (
                    <MiniFeatureCard
                      key={index}
                      title={refuel.title}
                      vehicle={refuel.vehicle}
                      main={refuel.main}
                      timestamp={refuel.timestamp}
                      type="refill"
                      earnings={refuel.earnings}
                    />
                  ))
                )}
              </FeatureCard>

              <FeatureCard
                title="Incident Reports"
                action="Log Incident"
                actionUrl="/driver/incident"
                history="View Incident History"
                historyUrl="#"
                icon={AlertCircle}
              >
                {incidentsLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-4 border-indigo-600 border-t-red-600"></div>
                    <span className="ml-2 text-sm text-gray-500">
                      Loading incidents...
                    </span>
                  </div>
                ) : incidentsError ? (
                  <div className="text-center py-4 text-sm text-red-500">
                    {incidentsError}
                  </div>
                ) : incidents.length === 0 ? (
                  <div className="text-center py-4 text-sm text-gray-500">
                    No incidents reported yet.
                  </div>
                ) : (
                  incidents.map((incident, index) => (
                    <MiniFeatureCard
                      key={index}
                      title={incident.title}
                      vehicle={incident.vehicle}
                      main={incident.main}
                      timestamp={incident.timestamp}
                      type="incident"
                      location={incident.location}
                    />
                  ))
                )}
              </FeatureCard>
            </div>
          </div>
          <div className="space-y-8">
            {/* Today's Summary */}
            <MainCard title="Today's Summary" icon={ClipboardList}>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <div>
                    <p className="text-sm font-medium text-amber-800">
                      Active Hours
                    </p>
                    <p className="text-lg font-bold text-amber-900">
                      {activeHours}
                    </p>
                  </div>
                  <Clock className="h-8 w-8 text-amber-600" />
                </div>

                <div className="flex justify-between items-center p-3 bg-green-50 rounded-xl border border-green-200">
                  <div>
                    <p className="text-sm font-medium text-green-800">
                      Completed Trips
                    </p>
                    <p className="text-lg font-bold text-green-900">
                      1 trip(s)
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </div>
            </MainCard>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showViewModal && selectedAssignment && (
        <ViewAssignmentDetails
          assignment={selectedAssignment}
          onClose={() => {
            setShowViewModal(false);
            setSelectedAssignment(null);
          }}
        />
      )}
      <Toaster />
    </DynamicTwoPaneSidebar>
  );
}
